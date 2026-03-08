"use client";

import { useEffect, useState } from "react";

const PLAN_LABELS: Record<string, { name: string; limit: number }> = {
  starter: { name: "Starter", limit: 500 },
  pro: { name: "Pro", limit: 2000 },
  business: { name: "Business", limit: 999999 },
};

export default function BillingPage() {
  const [usage, setUsage] = useState<{
    plan: string;
    limit: number | null;
    messageCount: number;
    addonTotal: number;
  } | null>(null);

  useEffect(() => {
    fetch("/api/proxy/usage")
      .then((r) => r.json())
      .then(setUsage)
      .catch(() => setUsage(null));
  }, []);

  const planInfo = usage?.plan ? PLAN_LABELS[usage.plan] : null;
  const limitDisplay = usage?.limit ?? planInfo?.limit ?? "—";

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-xl font-semibold tracking-tight text-[var(--text)]">
          Abonelik & Fatura
        </h1>
        <p className="mt-0.5 text-sm text-[var(--text-muted)]">
          Mevcut plan ve limitiniz. Limit yükseltmek için yönetici ile iletişime geçin.
        </p>
      </header>

      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="text-sm font-semibold text-[var(--text)]">Mevcut durum</h2>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-xs text-[var(--text-muted)]">Plan</dt>
            <dd className="font-medium text-[var(--text)]">{planInfo?.name ?? usage?.plan ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--text-muted)]">Aylık mesaj limiti</dt>
            <dd className="font-medium text-[var(--text)]">{limitDisplay}</dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--text-muted)]">Bu ay kullanılan</dt>
            <dd className="font-medium text-[var(--text)]">{usage?.messageCount ?? 0}</dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--text-muted)]">Ek paket (bu ay)</dt>
            <dd className="font-medium text-[var(--text)]">+{usage?.addonTotal ?? 0}</dd>
          </div>
        </dl>
      </section>

      <div className="rounded-xl border border-[var(--accent-muted)] bg-[var(--accent-muted)]/50 p-4">
        <p className="text-sm text-[var(--text)]">
          <strong>Limit yükseltmek</strong> veya plan değiştirmek için yönetici ile iletişime geçin. Ödeme ve limit ataması yönetici tarafından yapılır.
        </p>
      </div>
    </div>
  );
}
