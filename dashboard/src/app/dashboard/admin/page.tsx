"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

type TenantRow = {
  id: string;
  name: string;
  email: string;
  plan: string;
  customLimitOverride: number | null;
  createdAt: string;
  _count: { users: number; connections: number };
};

export default function AdminPage() {
  const { data: session } = useSession();
  const isAdmin = (session?.user as { role?: string } | undefined)?.role === "admin";
  const [tenants, setTenants] = useState<TenantRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [edits, setEdits] = useState<Record<string, { plan?: string; customLimitOverride?: string }>>({});

  useEffect(() => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    fetch("/api/proxy/admin/tenants")
      .then((r) => r.json())
      .then((data) => {
        setTenants(Array.isArray(data) ? data : []);
        setEdits({});
      })
      .catch(() => setTenants([]))
      .finally(() => setLoading(false));
  }, [isAdmin]);

  if (!loading && !isAdmin) {
    return (
      <div className="space-y-10">
        <h1 className="text-xl font-semibold text-[var(--text)]">Yönetim</h1>
        <p className="text-sm text-[var(--text-muted)]">Bu sayfaya erişim yetkiniz yok.</p>
      </div>
    );
  }

  const setEdit = (id: string, field: "plan" | "customLimitOverride", value: string) => {
    setEdits((prev) => ({
      ...prev,
      [id]: { ...prev[id], [field]: value },
    }));
  };

  const save = async (id: string) => {
    const e = edits[id];
    if (!e) return;
    setSaving(id);
    try {
      const res = await fetch(`/api/proxy/admin/tenants/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan: e.plan || undefined,
          customLimitOverride: e.customLimitOverride === "" || e.customLimitOverride === undefined ? null : parseInt(e.customLimitOverride, 10),
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err?.error || "Kaydedilemedi");
        return;
      }
      const data = await res.json();
      setTenants((prev) =>
        prev.map((t) => (t.id === id ? { ...t, plan: data.plan ?? t.plan, customLimitOverride: data.customLimitOverride ?? t.customLimitOverride } : t))
      );
      setEdits((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    } catch {
      alert("Bağlantı hatası");
    } finally {
      setSaving(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-10">
        <h1 className="text-xl font-semibold text-[var(--text)]">Yönetim</h1>
        <p className="text-sm text-[var(--text-muted)]">Yükleniyor...</p>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-xl font-semibold tracking-tight text-[var(--text)]">Yönetim</h1>
        <p className="mt-0.5 text-sm text-[var(--text-muted)]">
          Kiracıların plan ve limitlerini buradan güncelleyin. Limit yükseltmek isteyen kullanıcı sizinle iletişime geçer.
        </p>
      </header>

      <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)]">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--border)]">
              <th className="p-3 font-medium text-[var(--text)]">Mağaza / E-posta</th>
              <th className="p-3 font-medium text-[var(--text)]">Plan</th>
              <th className="p-3 font-medium text-[var(--text)]">Özel limit</th>
              <th className="p-3 font-medium text-[var(--text)]">İşlem</th>
            </tr>
          </thead>
          <tbody>
            {tenants.map((t) => {
              const e = edits[t.id] ?? {};
              const planVal = e.plan !== undefined ? e.plan : t.plan;
              const limitVal = e.customLimitOverride !== undefined ? String(e.customLimitOverride ?? "") : (t.customLimitOverride != null ? String(t.customLimitOverride) : "");
              const hasChange = e.plan !== undefined || e.customLimitOverride !== undefined;
              return (
                <tr key={t.id} className="border-b border-[var(--border)] last:border-0">
                  <td className="p-3">
                    <div className="font-medium text-[var(--text)]">{t.name}</div>
                    <div className="text-xs text-[var(--text-muted)]">{t.email}</div>
                  </td>
                  <td className="p-3">
                    <select
                      className="rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-[var(--text)]"
                      value={planVal}
                      onChange={(ev) => setEdit(t.id, "plan", ev.target.value)}
                    >
                      <option value="starter">Starter</option>
                      <option value="pro">Pro</option>
                      <option value="business">Business</option>
                    </select>
                  </td>
                  <td className="p-3">
                    <input
                      type="number"
                      min="0"
                      placeholder="Plan varsayılanı"
                      className="w-24 rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-[var(--text)]"
                      value={limitVal}
                      onChange={(ev) => setEdit(t.id, "customLimitOverride", ev.target.value)}
                    />
                  </td>
                  <td className="p-3">
                    {hasChange && (
                      <button
                        type="button"
                        disabled={saving === t.id}
                        className="rounded bg-[var(--accent)] px-3 py-1 text-xs font-medium text-white disabled:opacity-50"
                        onClick={() => save(t.id)}
                      >
                        {saving === t.id ? "Kaydediliyor..." : "Kaydet"}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
