import { NextResponse } from "next/server";

export async function GET() {
  const base = new Date();
  return NextResponse.json([
    { id: "1", eventType: "whatsapp_message_sent", createdAt: new Date(base.getTime() - 3600000).toISOString(), metadata: {} },
    { id: "2", eventType: "order_query", createdAt: new Date(base.getTime() - 7200000).toISOString(), metadata: {} },
    { id: "3", eventType: "whatsapp_message_sent", createdAt: new Date(base.getTime() - 86400000).toISOString(), metadata: {} },
  ]);
}
