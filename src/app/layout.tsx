import type { Metadata } from "next";
import Link from "next/link";
import { TopNav } from "@/components/TopNav";
import "./globals.css";

export const metadata: Metadata = {
  title: "SetuDesk — Public Service Helpdesk",
  description:
    "File ration, farmer relief, or certificate requests in Odia, Hindi, or English with no document uploads.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-[#f6f1e6] text-[#1b365d] antialiased">
        <TopNav />
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
          {children}
        </main>
        <footer className="border-t border-[#c9bea8] bg-[#ede5d4]/60">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-[#3c5477] sm:px-6">
            <span>SetuDesk · Odia, Hindi &amp; English</span>
            <Link
              href="/officer"
              className="font-semibold text-[#1b365d] underline underline-offset-4 hover:text-[#b83a24]"
            >
              Officer / Admin Portal →
            </Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
