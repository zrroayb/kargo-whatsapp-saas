import { PrismaClient } from "@prisma/client";
import { searchOrdersAndGetTrackingLink } from "./orderSearch.js";
import { getCarrierTrackingUrl } from "./trackingLinks.js";

const prisma = new PrismaClient();

const TRIGGERS = {
  kargo: ["kargo", "gönderi", "paket", "nerede", "takip", "sipariş"],
  iade: ["iade", "iptal", "değişim"],
  iletisim: ["iletisim", "iletişim", "tel", "telefon", "destek", "müşteri"],
  menu: ["menü", "menu", "yardım", "yardim", "başla", "basla", "merhaba", "selam"],
};

export async function processUserMessage(
  tenantId: string,
  phone: string,
  message: string
): Promise<string | null> {
  const normalized = message.trim().toLowerCase();

  // Karşılama / Yardım
  if (TRIGGERS.menu.some((t) => normalized.includes(t))) {
    return getMenuMessage(tenantId);
  }

  // İade politikası
  if (TRIGGERS.iade.some((t) => normalized.includes(t))) {
    return getReturnPolicy(tenantId);
  }

  // İletişim
  if (TRIGGERS.iletisim.some((t) => normalized.includes(t))) {
    return "Müşteri hizmetlerimizle iletişime geçmek için mağaza sayfamızı ziyaret edebilir veya bu numaradan bizi arayabilirsiniz.";
  }

  // Kargo / Sipariş sorgusu
  if (TRIGGERS.kargo.some((t) => normalized.includes(t)) || isOrderNumber(normalized)) {
    const result = await searchOrdersAndGetTrackingLink(tenantId, phone, normalized);
    return result;
  }

  // Belirsiz - menü göster
  return getMenuMessage(tenantId);
}

function isOrderNumber(text: string): boolean {
  return /^[a-z0-9\-]{4,20}$/i.test(text) && !TRIGGERS.menu.some((t) => text.includes(t));
}

async function getMenuMessage(tenantId: string): Promise<string> {
  const settings = await prisma.tenantSettings.findUnique({
    where: { tenantId },
  });

  const welcome = settings?.welcomeMessage || "Merhaba! Size nasıl yardımcı olabiliriz?";
  return `${welcome}\n\n📦 *Kargo sorgusu*: "kargo nerede" veya sipariş numaranızı yazın\n📋 *İade politikası*: "iade" yazın\n📞 *İletişim*: "iletişim" yazın`;
}

async function getReturnPolicy(tenantId: string): Promise<string> {
  const settings = await prisma.tenantSettings.findUnique({
    where: { tenantId },
  });
  return (
    settings?.returnPolicy ||
    "İade politikamız hakkında bilgi almak için lütfen mağaza sayfamızı ziyaret edin veya müşteri hizmetlerimizle iletişime geçin."
  );
}
