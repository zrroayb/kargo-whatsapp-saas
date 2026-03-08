"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";

const nav = [
  { href: "/dashboard", label: "Özet" },
  { href: "/dashboard/connections", label: "Bağlamalar" },
  { href: "/dashboard/usage", label: "Kullanım" },
  { href: "/dashboard/billing", label: "Fatura" },
  { href: "/dashboard/settings", label: "Ayarlar" },
];

export function Nav() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const isAdmin = (session?.user as { role?: string } | undefined)?.role === "admin";
  const links = isAdmin ? [...nav, { href: "/dashboard/admin", label: "Yönetim" }] : nav;
  return (
    <nav className="flex flex-col gap-0.5">
      {links.map(({ href, label }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            data-active={active}
            className="rounded-lg px-3 py-2 text-sm text-[var(--text-muted)] transition-colors hover:bg-[var(--bg)] hover:text-[var(--text)] data-[active=true]:bg-[var(--accent-muted)] data-[active=true]:font-medium data-[active=true]:text-[var(--accent-hover)]"
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
