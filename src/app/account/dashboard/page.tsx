import type { Metadata } from "next";
import DashboardShell from "@/components/DashboardShell";

export const metadata: Metadata = {
  title: "Customer Dashboard | SiteMarket",
  robots: { index: false, follow: false },
};

export default function CustomerDashboardPage() {
  return <DashboardShell role="customer" />;
}
