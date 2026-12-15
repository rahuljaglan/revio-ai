import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { planAgentTask } from "@/lib/agent/planner";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a valid JSON request." }, { status: 400 });
  }

  const payload = body as { message?: unknown } | null;
  if (typeof payload?.message !== "string" || !payload.message.trim()) {
    return NextResponse.json({ error: "message must be a non-empty string." }, { status: 400 });
  }
  if (payload.message.length > 2000) {
    return NextResponse.json({ error: "Message is too long (maximum 2,000 characters)." }, { status: 400 });
  }

  const task = planAgentTask(randomUUID(), payload.message);
  return NextResponse.json(task, {
    status: 202,
    headers: { "Cache-Control": "no-store" },
  });
}
