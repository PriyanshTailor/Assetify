import type { Metadata } from "next";
import { LogoutAction } from "@/features/auth/auth-forms";
export const metadata: Metadata = {
  title: "Sign out",
  description: "Confirm sign out from your ASSETIFY account.",
};
export default function LogoutPage() {
  return <LogoutAction />;
}
