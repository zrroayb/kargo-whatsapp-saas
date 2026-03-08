import axios from "axios";

interface TrendyolConfig {
  sellerId: string;
  apiKey: string;
  apiSecret: string;
}

// Trendyol Open API - sipariş sorgulama (örnek yapı)
export async function searchTrendyolOrders(
  config: TrendyolConfig,
  phone: string,
  orderId?: string | null
): Promise<{ trackingNumber?: string; carrier?: string; trackingUrl?: string; orderId?: string } | null> {
  const { sellerId, apiKey, apiSecret } = config;
  const auth = Buffer.from(`${apiKey}:${apiSecret}`).toString("base64");

  try {
    const url = "https://api.trendyol.com/sapigw/suppliers/" + sellerId + "/orders";
    const params: Record<string, string | number> = { page: 0, size: 50 };
    if (orderId) params.orderNumber = orderId;

    const res = await axios.get(url, {
      params,
      headers: {
        Authorization: `Basic ${auth}`,
        "User-Agent": "KargoWhatsApp-SaaS/1.0",
      },
    });

    const orders = res.data.content || [];
    let match = orders[0];

    if (!orderId && orders.length > 1) {
      match = orders.find((o: Record<string, unknown>) => {
        const addr = o.shipmentAddress as { phone?: string } | undefined;
        const p = (addr?.phone || "").replace(/\D/g, "");
        return p && (p.includes(phone) || phone.includes(p));
      }) || orders[0];
    }

    if (!match) return null;

    const shipment = (match as { shipment?: { trackingNumber?: string; carrier?: { name?: string } } }).shipment;
    const trackingNumber = shipment?.trackingNumber;
    const carrier = shipment?.carrier?.name;

    if (trackingNumber) {
      return {
        trackingNumber,
        carrier: carrier || undefined,
        trackingUrl: undefined,
        orderId: String((match as { orderNumber?: string }).orderNumber || match),
      };
    }
    return null;
  } catch (err) {
    console.error("Trendyol search error:", err);
    return null;
  }
}
