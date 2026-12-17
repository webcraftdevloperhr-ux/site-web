import type { Metadata } from "next";
import DashboardShell from "@/components/DashboardShell";

export const metadata: Metadata = {
  title: "Seller Dashboard | SiteMarket",
  robots: { index: false, follow: false },
};

export default function SellerDashboardPage() {
  return <DashboardShell role="seller" />;
}
