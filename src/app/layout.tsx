import type { Metadata } from "next";
import "./globals.css";
import FloatingSupportWidget from "@/components/FloatingSupportWidget";

export const metadata: Metadata = {
  title: "SiteMarket — Digital Products & Creator Marketplace",
  description:
    "Explore templates, UI kits, source codes, and e-books on SiteMarket.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#090d16] text-slate-100 antialiased">
        {children}
        <FloatingSupportWidget />
      </body>
    </html>
  );
}
