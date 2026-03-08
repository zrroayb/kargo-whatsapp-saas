"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

const PLATFORMS = [
  { type: "whatsapp", name: "WhatsApp Business" },
  { type: "shopify", name: "Shopify" },
  { type: "trendyol", name: "Trendyol" },
  { type: "etsy", name: "Etsy" },
];

type Connection = { id: string; type: string; status: string; metadata?: unknown };

export default function ConnectionsPage() {
  const { data: session } = useSession();
  const tenantId = (session?.user as { tenantId?: string } | undefined)?.tenantId;
  const [connections, setConnections] = useState<Connection[]>([]);
  const [whatsappOpen, setWhatsappOpen] = useState(false);
  const [phoneNumberId, setPhoneNumberId] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!tenantId) return;
    fetch("/api/proxy/connections")
      .then((r) => r.json())
      .then((d) => setConnections(Array.isArray(d) ? d : []))
      .catch(() => setConnections([]));
  }, [tenantId]);

  const hasWhatsApp = connections.some((c) => c.type === "whatsapp" && c.status === "connected");

  const saveWhatsApp = async () => {
    const pid = phoneNumberId.trim();
    const token = accessToken.trim();
    if (!pid || !token) {
      alert("Phone Number ID ve Access Token gerekli.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/proxy/connections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "whatsapp",
          config: { phoneNumberId: pid, accessToken: token },
          metadata: {},
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err?.error || "Kaydedilemedi");
        return;
      }
      setConnections((prev) => {
        const rest = prev.filter((c) => c.type !== "whatsapp");
        return [...rest, { id: "", type: "whatsapp", status: "connected" }];
      });
      setWhatsappOpen(false);
      setPhoneNumberId("");
      setAccessToken("");
    } catch {
      alert("Bağlantı hatası");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-xl font-semibold tracking-tight text-[var(--text)]">Bağlamalar</h1>
        <p className="mt-0.5 text-sm text-[var(--text-muted)]">
          Mağazalarınızı ve WhatsApp hesabınızı bağlayın
        </p>
      </header>

      <section className="space-y-4">
        {PLATFORMS.map((p) => {
          const connected = connections.some((c) => c.type === p.type && c.status === "connected");
          const isWhatsApp = p.type === "whatsapp";
          return (
            <div
              key={p.type}
              className="flex flex-col gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-medium text-[var(--text)]">{p.name}</h2>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                    {connected ? "Bağlı" : "Bağlı değil · API bilgilerinizi girin"}
                  </p>
                </div>
                {isWhatsApp ? (
                  <button
                    type="button"
                    className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)]"
                    onClick={() => setWhatsappOpen(true)}
                  >
                    {connected ? "Güncelle" : "Bağla"}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)]"
                    onClick={() => alert("Bu platform için bağlama yakında.")}
                  >
                    Bağla
                  </button>
                )}
              </div>
              {isWhatsApp && whatsappOpen && (
                <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
                  <p className="text-xs text-[var(--text-muted)]">
                    Meta for Developers → WhatsApp → Test numarası ve geçici token ile test edebilirsiniz.
                  </p>
                  <input
                    type="text"
                    placeholder="Phone Number ID"
                    className="w-full rounded border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                    value={phoneNumberId}
                    onChange={(e) => setPhoneNumberId(e.target.value)}
                  />
                  <input
                    type="password"
                    placeholder="Access Token"
                    className="w-full rounded border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                    value={accessToken}
                    onChange={(e) => setAccessToken(e.target.value)}
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={saving}
                      className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                      onClick={saveWhatsApp}
                    >
                      {saving ? "Kaydediliyor..." : "Kaydet"}
                    </button>
                    <button
                      type="button"
                      className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium"
                      onClick={() => setWhatsappOpen(false)}
                    >
                      İptal
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
}
