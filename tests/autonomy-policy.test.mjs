import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import vm from "node:vm";
import ts from "typescript";

const here = dirname(fileURLToPath(import.meta.url));
const source = readFileSync(resolve(here, "../lib/agent/autonomy-policy.ts"), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const module = { exports: {} };
vm.runInNewContext(compiled, { module, exports: module.exports });
const { evaluateAutonomyPolicy } = module.exports;

test("denies actions without user permission", () => {
  const result = evaluateAutonomyPolicy({
    action: "read_only", risk: "low", integrationAvailable: true,
    userPermissionGranted: false, explicitApproval: false, exactDetailsConfirmed: false,
  });
  assert.equal(result.decision, "DENY");
});

test("denies actions without a supported integration", () => {
  const result = evaluateAutonomyPolicy({
    action: "purchase", risk: "medium", integrationAvailable: false,
    userPermissionGranted: true, explicitApproval: true, exactDetailsConfirmed: true,
  });
  assert.equal(result.decision, "DENY");
});

test("requires approval for purchases until exact details are confirmed", () => {
  const result = evaluateAutonomyPolicy({
    action: "purchase", risk: "medium", integrationAvailable: true,
    userPermissionGranted: true, explicitApproval: false, exactDetailsConfirmed: false,
    amount: 1200,
  });
  assert.equal(result.decision, "REQUIRE_APPROVAL");
});

test("allows a permitted purchase after exact-detail approval", () => {
  const result = evaluateAutonomyPolicy({
    action: "purchase", risk: "medium", integrationAvailable: true,
    userPermissionGranted: true, explicitApproval: true, exactDetailsConfirmed: true,
    amount: 1200,
  });
  assert.equal(result.decision, "ALLOW");
});

test("keeps high-impact financial actions behind human approval", () => {
  const result = evaluateAutonomyPolicy({
    action: "payment", risk: "low", integrationAvailable: true,
    userPermissionGranted: true, explicitApproval: true, exactDetailsConfirmed: true,
    amount: 500,
  });
  assert.equal(result.decision, "REQUIRE_APPROVAL");
});

test("rejects invalid monetary amounts", () => {
  const result = evaluateAutonomyPolicy({
    action: "purchase", risk: "medium", integrationAvailable: true,
    userPermissionGranted: true, explicitApproval: true, exactDetailsConfirmed: true,
    amount: Number.NaN,
  });
  assert.equal(result.decision, "DENY");
});
