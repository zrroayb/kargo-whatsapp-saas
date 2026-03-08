"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";

export default function UsagePage() {
  const { data: session } = useSession();
  const tenantId = (session?.user as { tenantId?: string } | undefined)?.tenantId;

  const [usage, setUsage] = useState<{
    messageCount: number;
    limit: number | null;
    addonTotal: number;
    plan: string;
  } | null>(null);

  useEffect(() => {
    if (!tenantId) return;
    fetch("/api/proxy/usage")
      .then((r) => r.json())
      .then(setUsage)
      .catch(() => setUsage({ messageCount: 0, limit: 500, addonTotal: 0, plan: "starter" }));
  }, [tenantId]);

  const percent = usage?.limit ? Math.min(100, (usage.messageCount / usage.limit) * 100) : 0;

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-xl font-semibold tracking-tight text-[var(--text)]">Kullanım</h1>
        <p className="mt-0.5 text-sm text-[var(--text-muted)]">
          {usage?.plan ?? "starter"} · {usage?.limit ?? "∞"} mesaj/ay
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Bu ay mesaj
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{usage?.messageCount ?? 0}</p>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Ek paket
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">+{usage?.addonTotal ?? 0}</p>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Toplam limit
          </p>
          <p className="mt-1 text-2xl font-semibold">{usage?.limit ?? "∞"}</p>
        </div>
      </section>

      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="text-sm font-semibold text-[var(--text)]">Kullanım</h2>
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[var(--border)]">
          <div
            className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
            style={{ width: `${percent}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-[var(--text-muted)]">
          %{percent.toFixed(0)} · {usage?.messageCount ?? 0} / {usage?.limit ?? "∞"}
        </p>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/dashboard/billing"
          className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)]"
        >
          Plan yükselt
        </Link>
        <button
          type="button"
          className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--bg)]"
          onClick={() => alert("Ek paket modal açılacak")}
        >
          Ek paket al
        </button>
      </div>
    </div>
  );
}
