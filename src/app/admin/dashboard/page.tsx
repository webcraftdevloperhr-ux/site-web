import type { Metadata } from "next";
import DashboardShell from "@/components/DashboardShell";

export const metadata: Metadata = {
  title: "Admin Dashboard | SiteMarket",
  robots: { index: false, follow: false },
};

export default function AdminDashboardPage() {
  return <DashboardShell role="admin" />;
}
