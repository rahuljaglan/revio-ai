import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import vm from "node:vm";
import ts from "typescript";

const here = dirname(fileURLToPath(import.meta.url));
const source = readFileSync(resolve(here, "../lib/agent/planner.ts"), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const module = { exports: {} };
vm.runInNewContext(compiled, { module, exports: module.exports });
const { planAgentTask } = module.exports;

test("routes hotel budget requests to travel", () => {
  const plan = planAgentTask("t1", "Find hotels within my budget for a trip");
  assert.equal(plan.category, "travel");
  assert.equal(plan.mode, "plan_only");
});

test("routes product comparisons to shopping", () => {
  const plan = planAgentTask("t2", "Compare iPhone models and prices");
  assert.equal(plan.category, "shopping");
  assert.ok(plan.steps.some((step) => step.id === "compare"));
});

test("marks purchase requests as approval-gated", () => {
  const plan = planAgentTask("t3", "Buy this laptop");
  assert.equal(plan.category, "shopping");
  assert.ok(plan.steps.some((step) => step.requiresApproval));
});

test("does not claim external execution", () => {
  const plan = planAgentTask("t4", "Research the best savings accounts");
  assert.equal(plan.status, "planned");
  assert.equal(plan.mode, "plan_only");
  assert.ok(plan.safeguards.some((item) => item.includes("No money is moved")));
  assert.ok(plan.limitations.some((item) => item.includes("not connected")));
});
