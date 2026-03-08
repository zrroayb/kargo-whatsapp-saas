import axios from "axios";

interface EtsyConfig {
  shopId: string;
  accessToken: string;
}

// Etsy Open API v3 - receipts (siparişler)
export async function searchEtsyOrders(
  config: EtsyConfig,
  _phone: string,
  orderId?: string | null
): Promise<{ trackingNumber?: string; carrier?: string; trackingUrl?: string; orderId?: string } | null> {
  const { shopId, accessToken } = config;

  try {
    const url = `https://openapi.etsy.com/v3/application/shops/${shopId}/receipts`;
    const params: Record<string, string | number> = { limit: 50 };
    if (orderId) params.receipt_id = orderId as unknown as number;

    const res = await axios.get(url, {
      params,
      headers: {
        "x-api-key": accessToken,
        Authorization: `Bearer ${accessToken}`,
      },
    });

    const receipts = res.data.results || [];
    const receipt = receipts[0];
    if (!receipt) return null;

    const shipments = (receipt as { shipments?: Array<{ tracking_code?: string; carrier_name?: string }> }).shipments;
    const ship = shipments?.[0];
    const trackingNumber = ship?.tracking_code;
    const carrier = ship?.carrier_name;

    if (trackingNumber) {
      return {
        trackingNumber,
        carrier: carrier || undefined,
        trackingUrl: undefined,
        orderId: String((receipt as { receipt_id?: number }).receipt_id || receipt),
      };
    }
    return null;
  } catch (err) {
    console.error("Etsy search error:", err);
    return null;
  }
}
