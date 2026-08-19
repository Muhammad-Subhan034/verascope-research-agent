import { NextResponse } from "next/server";
import { listRuns } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  const runs = await listRuns();
  return NextResponse.json({ runs });
}
