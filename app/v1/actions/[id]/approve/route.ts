import { NextResponse } from "next/server";
import { getDemoAction, updateDemoAction } from "@/lib/server/demoActions";

export const dynamic = "force-dynamic";

type Context = { params: { id: string } };

export async function POST(_request: Request, { params }: Context) {
  const id = params.id;
  if (!id || id.length > 100) {
    return NextResponse.json({ error: "Invalid action ID." }, { status: 400 });
  }

  const action = getDemoAction(id);
  if (!action) {
    return NextResponse.json(
      { error: "This demo action was not found. Prepare the payment again; demo actions may expire when the server restarts." },
      { status: 404 },
    );
  }

  if (action.status !== "pending_approval") {
    return NextResponse.json({ error: `This action is already ${action.status}.` }, { status: 409 });
  }

  // This endpoint only completes a local simulation. It does not call a bank,
  // UPI provider, payment gateway, or any external payment rail.
  const completed = { ...action, status: "completed_demo" as const, isDemo: true as const };
  updateDemoAction(completed);

  return NextResponse.json(completed, {
    headers: { "Cache-Control": "no-store" },
  });
}
