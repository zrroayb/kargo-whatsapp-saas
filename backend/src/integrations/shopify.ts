import axios from "axios";

interface ShopifyConfig {
  storeUrl: string;
  accessToken: string;
}

interface ShopifyOrder {
  id: number;
  order_number?: string;
  name?: string;
  shipping_address?: { phone?: string };
  fulfillments?: Array<{
    tracking_number?: string;
    tracking_company?: string;
    tracking_url?: string;
  }>;
}

export async function searchShopifyOrders(
  config: ShopifyConfig,
  phone: string,
  orderId?: string | null
): Promise<{ trackingNumber?: string; carrier?: string; trackingUrl?: string; orderId?: string } | null> {
  const { storeUrl, accessToken } = config;
  const base = storeUrl.replace(/\/$/, "").replace(/\.myshopify\.com/, "");
  const url = `https://${base}.myshopify.com/admin/api/2024-01/orders.json`;

  try {
    let orders: ShopifyOrder[] = [];

    if (orderId) {
      const res = await axios.get(url, {
        params: { name: orderId, limit: 5 },
        headers: { "X-Shopify-Access-Token": accessToken },
      });
      orders = res.data.orders || [];
    } else {
      const res = await axios.get(url, {
        params: { limit: 50, status: "any" },
        headers: { "X-Shopify-Access-Token": accessToken },
      });
      orders = (res.data.orders || []).filter((o: ShopifyOrder) => {
        const p = o.shipping_address?.phone?.replace(/\D/g, "") || "";
        return p.includes(phone) || phone.includes(p);
      });
    }

    const order = orders[0];
    if (!order) return null;

    const fulfillment = order.fulfillments?.find(
      (f) => f.tracking_number || f.tracking_url
    );
    const trackingNumber = fulfillment?.tracking_number;
    const carrier = fulfillment?.tracking_company;
    const trackingUrl = fulfillment?.tracking_url;

    if (trackingNumber || trackingUrl) {
      return {
        trackingNumber: trackingNumber || undefined,
        carrier: carrier || undefined,
        trackingUrl: trackingUrl || undefined,
        orderId: order.name || String(order.id),
      };
    }
    return null;
  } catch (err) {
    console.error("Shopify search error:", err);
    return null;
  }
}
