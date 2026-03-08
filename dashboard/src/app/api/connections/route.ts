import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json([
    { id: "1", type: "whatsapp", status: "connected", metadata: { displayName: "Mağaza WhatsApp" } },
    { id: "2", type: "shopify", status: "disconnected", metadata: null },
    { id: "3", type: "trendyol", status: "disconnected", metadata: null },
    { id: "4", type: "etsy", status: "disconnected", metadata: null },
  ]);
}
