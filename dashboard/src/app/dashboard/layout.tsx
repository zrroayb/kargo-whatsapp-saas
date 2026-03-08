import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Nav } from "@/components/Nav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/login?callbackUrl=/dashboard");
  }

  return (
    <div className="flex min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-10 w-52 border-r border-[var(--border)] bg-[var(--surface)]">
        <div className="flex h-full flex-col px-4 py-6">
          <Link
            href="/dashboard"
            className="mb-8 text-lg font-semibold tracking-tight text-[var(--text)]"
          >
            Kargo WhatsApp
          </Link>
          <Nav />
          <div className="mt-auto border-t border-[var(--border)] pt-4">
            <Link
              href="/api/auth/signout"
              className="block rounded-lg px-3 py-2 text-sm text-[var(--text-muted)] hover:bg-[var(--bg)]"
            >
              Çıkış
            </Link>
          </div>
        </div>
      </aside>
      <main className="flex-1 pl-52">
        <div className="mx-auto max-w-3xl px-6 py-10">{children}</div>
      </main>
    </div>
  );
}
