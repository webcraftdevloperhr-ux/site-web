import type { Metadata } from "next";
import "./globals.css";
import FloatingSupportWidget from "@/components/FloatingSupportWidget";

export const metadata: Metadata = {
  title: "SiteMarket — Digital Products & Creator Marketplace",
  description: "Explore templates, UI kits, source codes, and e-books on SiteMarket.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#f7f9fc] text-slate-900 antialiased">
        {children}
        <FloatingSupportWidget />
      </body>
    </html>
  );
}
