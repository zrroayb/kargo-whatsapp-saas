import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function Home() {
  const session = await getServerSession(authOptions);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6">
      <div className="w-full max-w-md text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--text)]">
          Kargo WhatsApp
        </h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          E-ticaret mağazaları için WhatsApp kargo takip ve müşteri hizmetleri
        </p>
        {session?.user ? (
          <Link
            href="/dashboard"
            className="mt-8 inline-block rounded-lg bg-[var(--accent)] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)]"
          >
            Dashboard’a git
          </Link>
        ) : (
          <div className="mt-8 flex gap-3 justify-center">
            <Link
              href="/login"
              className="rounded-lg bg-[var(--accent)] px-6 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
            >
              Giriş yap
            </Link>
            <Link
              href="/signup"
              className="rounded-lg border border-[var(--border)] px-6 py-2.5 text-sm font-medium hover:bg-[var(--bg)]"
            >
              Kayıt ol
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
