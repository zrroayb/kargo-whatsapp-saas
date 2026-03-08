import { PrismaClient } from "@prisma/client";
import axios from "axios";

const prisma = new PrismaClient();
const WHATSAPP_API = "https://graph.facebook.com/v18.0";

/** Webhook'tan gelen phone_number_id ile tenant + bağlantı bilgisini bulur (şirketin kendi token'ı için). */
export async function getConnectionByWhatsAppPhone(phoneNumberId: string) {
  const connections = await prisma.connection.findMany({
    where: { type: "whatsapp", status: "connected" },
    include: { tenant: true },
  });
  const connection = connections.find(
    (c) => (c.config as { phoneNumberId?: string })?.phoneNumberId === phoneNumberId
  );
  return connection ?? null;
}

/** @deprecated getConnectionByWhatsAppPhone kullan; token için connection gerekli */
export async function getTenantByWhatsAppPhone(phoneNumberId: string) {
  const conn = await getConnectionByWhatsAppPhone(phoneNumberId);
  return conn?.tenant ?? null;
}

export async function checkAndIncrementUsage(
  tenantId: string,
  eventType: string
): Promise<boolean> {
  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
    include: { usageAddons: true },
  });
  if (!tenant) return false;

  const now = new Date();
  const periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const periodMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  const baseLimit = getPlanLimit(tenant.plan);
  const addons = await prisma.usageAddon.findMany({
    where: { tenantId, periodMonth },
  });
  const addonTotal = addons.reduce((s, a) => s + a.addonMessages, 0);
  const limit = baseLimit === -1 ? 999999 : baseLimit + addonTotal;

  if (baseLimit !== -1 && limit < 0) return false;

  const count = await prisma.usageLog.count({
    where: {
      tenantId,
      eventType: "whatsapp_message_sent",
      createdAt: { gte: periodStart },
    },
  });

  if (baseLimit !== -1 && count >= limit) return false;

  await prisma.usageLog.create({
    data: { tenantId, eventType },
  });
  return true;
}

function getPlanLimit(plan: string): number {
  switch (plan) {
    case "starter":
      return 500;
    case "pro":
      return 2000;
    case "business":
      return -1;
    default:
      return 500;
  }
}

/** accessToken verilmezse env'deki WHATSAPP_ACCESS_TOKEN kullanılır (tek tenant / test). Canlıda her şirket kendi token'ı ile gönderilmeli. */
export async function sendWhatsAppText(
  phoneNumberId: string,
  toPhone: string,
  text: string,
  accessToken?: string
) {
  const token = accessToken ?? process.env.WHATSAPP_ACCESS_TOKEN;
  if (!token) throw new Error("WhatsApp access token missing (tenant token or WHATSAPP_ACCESS_TOKEN)");

  const url = `${WHATSAPP_API}/${phoneNumberId}/messages`;
  await axios.post(
    url,
    {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: toPhone.replace(/\D/g, ""),
      type: "text",
      text: { body: text },
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );
}
