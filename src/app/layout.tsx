import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "F5 Crypto — TPM Valuation Dashboard",
  description: "Token Price Multiple valuation framework for crypto assets",
  robots: { index: false, follow: false },
};

const NAV_ITEMS = [
  { href: "/", label: "Overview" },
  { href: "/screener", label: "Screener" },
  { href: "/sectors", label: "Sectors" },
  { href: "/correlation", label: "Correlation Lab" },
  { href: "/methodology", label: "Methodology" },
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {/* Header */}
        <header className="border-b border-border bg-card">
          <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-6">
              <Link href="/" className="font-semibold text-lg tracking-tight">
                F5 Crypto <span className="text-accent">TPM</span>
              </Link>
              <nav className="hidden md:flex items-center gap-1">
                {NAV_ITEMS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground rounded-md transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>
            <div className="text-xs text-muted-foreground font-mono">
              Internal Dashboard
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 max-w-7xl mx-auto px-4 py-6 w-full">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-border py-4">
          <div className="max-w-7xl mx-auto px-4 text-center text-xs text-muted-foreground">
            F5 Crypto Capital GmbH — Internal Dashboard — Data: DefiLlama,
            CoinGecko
          </div>
        </footer>
      </body>
    </html>
  );
}
