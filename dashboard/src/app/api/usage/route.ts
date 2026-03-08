import { NextResponse } from "next/server";

export async function GET() {
  const now = new Date();
  const periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
  return NextResponse.json({
    messageCount: 127,
    limit: 500,
    addonTotal: 0,
    plan: "starter",
    periodStart: periodStart.toISOString(),
  });
}
