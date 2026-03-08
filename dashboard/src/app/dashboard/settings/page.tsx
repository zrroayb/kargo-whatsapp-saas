"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

type Settings = {
  companyName: string;
  logoUrl: string;
  tagline: string;
  returnPolicy: string;
  welcomeMessage: string;
};

const defaultSettings: Settings = {
  companyName: "",
  logoUrl: "",
  tagline: "",
  returnPolicy: "14 gün içinde ücretsiz iade. Ürün kullanılmamış ve orijinal ambalajında olmalıdır.",
  welcomeMessage: "Merhaba! Size nasıl yardımcı olabiliriz?",
};

export default function SettingsPage() {
  const { data: session } = useSession();
  const tenantId = (session?.user as { tenantId?: string } | undefined)?.tenantId;

  const [companyName, setCompanyName] = useState(defaultSettings.companyName);
  const [logoUrl, setLogoUrl] = useState(defaultSettings.logoUrl);
  const [tagline, setTagline] = useState(defaultSettings.tagline);
  const [returnPolicy, setReturnPolicy] = useState(defaultSettings.returnPolicy);
  const [welcomeMessage, setWelcomeMessage] = useState(defaultSettings.welcomeMessage);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!tenantId) return;
    fetch("/api/proxy/settings")
      .then((r) => r.json())
      .then((data: Partial<Settings> & { error?: string }) => {
        if (data.error) return;
        setCompanyName(data.companyName ?? "");
        setLogoUrl(data.logoUrl ?? "");
        setTagline(data.tagline ?? "");
        setReturnPolicy(data.returnPolicy ?? defaultSettings.returnPolicy);
        setWelcomeMessage(data.welcomeMessage ?? defaultSettings.welcomeMessage);
      })
      .catch(() => {});
  }, [tenantId]);

  const handleSave = () => {
    if (!tenantId) {
      alert("Oturum bulunamadı. Yeniden giriş yapın.");
      return;
    }
    fetch("/api/proxy/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        companyName: companyName.trim(),
        logoUrl: logoUrl.trim(),
        tagline: tagline.trim(),
        returnPolicy,
        welcomeMessage,
      }),
    })
      .then(async (res) => {
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          alert(err?.error || "Kaydedilirken hata oluştu");
          return;
        }
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      })
      .catch(() => alert("Kaydedilirken hata oluştu"));
  };

  const displayName = companyName.trim() || "Mağazanız";
  const displayTagline = tagline.trim() || null;

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-xl font-semibold tracking-tight text-[var(--text)]">Ayarlar</h1>
        <p className="mt-0.5 text-sm text-[var(--text-muted)]">
          Aşağıdaki alanları siz doldurursunuz; mağazanıza mesaj atan müşterileriniz ilk karşılamada bunları görür.
        </p>
      </header>

      {/* Müşteri memnuniyeti perspektifi */}
      <div className="rounded-xl border border-[var(--accent-muted)] bg-[var(--accent-muted)]/50 p-4">
        <p className="text-xs font-medium uppercase tracking-wider text-[var(--accent-hover)]">
          Müşteri memnuniyeti
        </p>
        <p className="mt-1 text-sm text-[var(--text)]">
          Müşterileriniz ilk mesajda markanızı görsün. Logo ve marka adı güven verir, tutarlı bir
          deneyim müşteri bağlılığını artırır.
        </p>
      </div>

      {/* Marka & Karşılama */}
      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-[var(--text)]">Marka & Karşılama</h2>
        <p className="text-xs text-[var(--text-muted)]">
          Doldurduğunuz marka adı, logo ve mesaj, mağazanıza WhatsApp’tan yazan kişilere ilk anda böyle gösterilir.
        </p>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--text)]">Marka / mağaza adı</label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Örn. Elma E-ticaret"
              className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text)]">Logo</label>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Logo URL’si (örn. CDN veya site adresinizdeki görsel)
            </p>
            <input
              type="url"
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              placeholder="https://..."
              className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text)]">Slogan <span className="font-normal text-[var(--text-muted)]">(opsiyonel)</span></label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="Örn. Güvenle alışveriş"
              className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
            />
          </div>
        </div>

        {/* Önizleme: Müşteriniz böyle görür */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Mağazanıza mesaj atanlar bu karşılamayı görür (önizleme)
          </p>
          <div className="mt-4 flex flex-col items-center rounded-lg border border-dashed border-[var(--border)] bg-[var(--bg)] p-6 text-center">
            {logoUrl.trim() ? (
              <img
                src={logoUrl}
                alt=""
                className="h-14 w-auto object-contain"
                onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--border)] text-xl font-semibold text-[var(--text-muted)]">
                {displayName.charAt(0).toUpperCase() || "M"}
              </div>
            )}
            <p className="mt-3 font-semibold text-[var(--text)]">{displayName}</p>
            {displayTagline && (
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">{displayTagline}</p>
            )}
            <p className="mt-4 max-w-sm text-sm text-[var(--text)]">{welcomeMessage || "Merhaba!"}</p>
          </div>
          <p className="mt-3 text-xs text-[var(--text-muted)]">
            İpucu: Tutarlı marka görünümü, müşterilerin sizi hatırlamasını ve güven duymasını kolaylaştırır.
          </p>
        </div>
      </section>

      {/* Karşılama mesajı */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <label className="block text-sm font-medium text-[var(--text)]">Karşılama mesajı</label>
        <p className="mt-0.5 text-xs text-[var(--text-muted)]">
          Müşteri ilk yazdığında gönderilecek metin (yukarıdaki önizlemede görünür)
        </p>
        <textarea
          value={welcomeMessage}
          onChange={(e) => setWelcomeMessage(e.target.value)}
          rows={3}
          className="mt-3 w-full resize-none rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
        />
      </section>

      {/* İade politikası */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <label className="block text-sm font-medium text-[var(--text)]">İade politikası</label>
        <p className="mt-0.5 text-xs text-[var(--text-muted)]">
          Müşteri “iade” yazdığında gösterilecek metin
        </p>
        <textarea
          value={returnPolicy}
          onChange={(e) => setReturnPolicy(e.target.value)}
          rows={4}
          className="mt-3 w-full resize-none rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
        />
      </section>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleSave}
          className="rounded-lg bg-[var(--accent)] px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)]"
        >
          {saved ? "Kaydedildi" : "Kaydet"}
        </button>
        {saved && (
          <span className="text-xs text-[var(--text-muted)]">Tüm ayarlar güncellendi</span>
        )}
      </div>
    </div>
  );
}
