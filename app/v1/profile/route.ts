import { NextResponse } from "next/server";
import { demoProfile } from "@/lib/demo/data";

export const dynamic = "force-dynamic";

export async function GET() {
  // All values are synthetic and must remain clearly labelled as demo data.
  return NextResponse.json(demoProfile, {
    headers: { "Cache-Control": "no-store" },
  });
}
