import { PrismaClient } from "@prisma/client";
import { searchShopifyOrders } from "../integrations/shopify.js";
import { searchTrendyolOrders } from "../integrations/trendyol.js";
import { searchEtsyOrders } from "../integrations/etsy.js";
import { getCarrierTrackingUrl } from "./trackingLinks.js";

type ShopifyConfig = { storeUrl: string; accessToken: string };
type TrendyolConfig = { sellerId: string; apiKey: string; apiSecret: string };
type EtsyConfig = { shopId: string; accessToken: string };

const prisma = new PrismaClient();

interface OrderResult {
  trackingNumber?: string;
  carrier?: string;
  trackingUrl?: string;
  orderId?: string;
}

export async function searchOrdersAndGetTrackingLink(
  tenantId: string,
  phone: string,
  userInput: string
): Promise<string> {
  const connections = await prisma.connection.findMany({
    where: { tenantId, status: "connected" },
  });

  const shopify = connections.find((c) => c.type === "shopify");
  const trendyol = connections.find((c) => c.type === "trendyol");
  const etsy = connections.find((c) => c.type === "etsy");

  const phoneNormalized = normalizePhone(phone);
  const maybeOrderId = isOrderLike(userInput) ? userInput : null;

  const results: OrderResult[] = [];
  const promises: Promise<OrderResult | null>[] = [];

  if (shopify) {
    promises.push(searchShopifyOrders(shopify.config as unknown as ShopifyConfig, phoneNormalized, maybeOrderId));
  }
  if (trendyol) {
    promises.push(searchTrendyolOrders(trendyol.config as unknown as TrendyolConfig, phoneNormalized, maybeOrderId));
  }
  if (etsy) {
    promises.push(searchEtsyOrders(etsy.config as unknown as EtsyConfig, phoneNormalized, maybeOrderId));
  }

  const resolved = await Promise.all(promises);
  for (const r of resolved) {
    if (r?.trackingNumber) results.push(r);
  }

  // Order query usage log
  await prisma.usageLog.create({
    data: { tenantId, eventType: "order_query", metadata: { phone: phoneNormalized } },
  });

  if (results.length === 0) {
    return "Bu numara veya sipariş numarası ile eşleşen sipariş bulunamadı. Lütfen sipariş numaranızı kontrol edin veya farklı bir telefon numarası ile sipariş verdiyseniz o numarayı deneyin.";
  }

  if (results.length === 1) {
    const r = results[0];
    const url = r.trackingUrl || (r.trackingNumber && r.carrier ? getCarrierTrackingUrl(r.carrier, r.trackingNumber) : null);
    if (url) {
      return `Kargonuz ${r.carrier || "kargo"} ile gönderildi.\n\nTakip linki: ${url}`;
    }
    return `Sipariş bulundu. Takip numarası: ${r.trackingNumber}`;
  }

  const lines = results.map((r, i) => {
    const url = r.trackingUrl || (r.trackingNumber && r.carrier ? getCarrierTrackingUrl(r.carrier, r.trackingNumber) : null);
    return `${i + 1}) ${r.carrier || "Kargo"}: ${url || r.trackingNumber}`;
  });
  return `Birden fazla sipariş bulundu:\n\n${lines.join("\n")}`;
}

function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, "").replace(/^0/, "").replace(/^90/, "");
}

function isOrderLike(s: string): boolean {
  return s.length >= 4 && s.length <= 25 && !/\s{2,}/.test(s);
}
