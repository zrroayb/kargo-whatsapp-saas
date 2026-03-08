import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Providers } from "@/components/Providers";
import "./globals.css";

const font = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Kargo WhatsApp",
  description: "E-ticaret kargo takip ve müşteri hizmetleri",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" className={font.variable}>
      <body className="min-h-screen bg-[var(--bg)] font-sans text-[var(--text)]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
