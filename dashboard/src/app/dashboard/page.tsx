"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

export default function DashboardPage() {
  const { data: session } = useSession();
  const tenantId = (session?.user as { tenantId?: string } | undefined)?.tenantId;

  const [usage, setUsage] = useState<{
    messageCount: number;
    limit: number | null;
    addonTotal: number;
    plan: string;
  } | null>(null);
  const [connections, setConnections] = useState<Array<{ type: string; status: string }>>([]);
  const [logs, setLogs] = useState<Array<{ eventType: string; createdAt: string }>>([]);

  useEffect(() => {
    if (!tenantId) return;
    fetch("/api/proxy/usage")
      .then((r) => r.json())
      .then(setUsage)
      .catch(() => setUsage({ messageCount: 0, limit: 500, addonTotal: 0, plan: "starter" }));
    fetch("/api/proxy/connections")
      .then((r) => r.json())
      .then((data) => setConnections(Array.isArray(data) ? data : []))
      .catch(() => setConnections([]));
    fetch("/api/proxy/usage/logs?limit=5")
      .then((r) => r.json())
      .then((data) => setLogs(Array.isArray(data) ? data : []))
      .catch(() => setLogs([]));
  }, [tenantId]);

  const percent = usage?.limit ? Math.min(100, (usage.messageCount / usage.limit) * 100) : 0;
  const isNearLimit = usage?.limit && percent >= 80;
  const platforms = ["whatsapp", "shopify", "trendyol", "etsy"];

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-xl font-semibold tracking-tight text-[var(--text)]">Özet</h1>
        <p className="mt-0.5 text-sm text-[var(--text-muted)]">Hoş geldiniz</p>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Bu ay mesaj
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {usage?.messageCount ?? 0}
            <span className="ml-1 text-sm font-normal text-[var(--text-muted)]">
              / {usage?.limit ?? "∞"}
            </span>
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Plan
          </p>
          <p className="mt-1 text-xl font-semibold capitalize">{usage?.plan ?? "starter"}</p>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Bağlı platform
          </p>
          <p className="mt-1 text-xl font-semibold">
            {connections.filter((c) => c.status === "connected").length}
          </p>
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
          {usage?.messageCount ?? 0} / {usage?.limit ?? "∞"} mesaj
          {isNearLimit && " · Limitin %80’ine yaklaştınız"}
        </p>
      </section>

      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="text-sm font-semibold text-[var(--text)]">Bağlantılar</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {platforms.map((t) => {
            const c = connections.find((x) => x.type === t);
            const connected = c?.status === "connected";
            return (
              <span
                key={t}
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  connected
                    ? "bg-[var(--accent-muted)] text-[var(--accent-hover)]"
                    : "bg-[var(--bg)] text-[var(--text-muted)]"
                }`}
              >
                {t}
              </span>
            );
          })}
        </div>
      </section>

      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="text-sm font-semibold text-[var(--text)]">Son aktivite</h2>
        <ul className="mt-4 space-y-2">
          {logs.length === 0 ? (
            <li className="text-xs text-[var(--text-muted)]">Henüz aktivite yok</li>
          ) : (
            logs.map((log, i) => (
              <li key={i} className="flex justify-between text-xs">
                <span className="text-[var(--text)]">{log.eventType}</span>
                <span className="text-[var(--text-muted)]">
                  {new Date(log.createdAt).toLocaleString("tr-TR", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}
