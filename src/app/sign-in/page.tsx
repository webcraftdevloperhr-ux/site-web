import type { Metadata } from "next";
import SignInScreen from "@/components/SignInScreen";

export const metadata: Metadata = {
  title: "Sign in | SiteMarket",
  description: "Secure access to your SiteMarket account.",
  robots: { index: false, follow: false },
};

export default function SignInPage() {
  return <SignInScreen />;
}
