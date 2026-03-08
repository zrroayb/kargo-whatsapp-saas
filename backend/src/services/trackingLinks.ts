// Türkiye kargo firmaları için takip URL şablonları
const CARRIER_URLS: Record<string, string> = {
  yurtici: "https://www.yurticikargo.com/tr/online-servisler/gonderi-sorgula?code={tracking}",
  "yurtiçi": "https://www.yurticikargo.com/tr/online-servisler/gonderi-sorgula?code={tracking}",
  aras: "https://www.araskargo.com.tr/cargo-tracking",
  mng: "https://www.mngkargo.com.tr/gonderi-takip?k={tracking}",
  ptt: "https://www.ptt.gov.tr/Sayfalar/Takip.aspx?q={tracking}",
  surat: "https://www.suratkargo.com.tr/kargo-takip",
  hepsijet: "https://www.hepsijet.com/gonderi-takip",
  trendyol: "https://www.trendyol.com/siparislerim",
  // Slug karşılaştırması için normalize
  "yurtici kargo": "https://www.yurticikargo.com/tr/online-servisler/gonderi-sorgula?code={tracking}",
  "aras kargo": "https://www.araskargo.com.tr/cargo-tracking",
  "mng kargo": "https://www.mngkargo.com.tr/gonderi-takip?k={tracking}",
};

export function getCarrierTrackingUrl(carrier: string, trackingNumber: string): string {
  const normalized = carrier.toLowerCase().trim().replace(/\s+/g, " ");
  let template = CARRIER_URLS[normalized] || CARRIER_URLS[carrier.toLowerCase()];

  if (!template) {
    for (const [key, url] of Object.entries(CARRIER_URLS)) {
      if (normalized.includes(key) || key.includes(normalized)) {
        template = url;
        break;
      }
    }
  }

  if (!template) {
    return `https://www.google.com/search?q=${encodeURIComponent(carrier + " " + trackingNumber + " takip")}`;
  }

  return template.replace("{tracking}", encodeURIComponent(trackingNumber));
}
