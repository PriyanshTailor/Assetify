import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSecurityOverview } from "@/features/auth/mock-adapter";
import { SecuritySettingsPanel } from "@/features/auth/account-panels";
export const metadata: Metadata = {
  title: "Security settings",
  description: "Review your ASSETIFY sessions and security settings.",
};
export default async function SecuritySettingsPage() {
  const overview = await getSecurityOverview();
  if (!overview.ok || !overview.user || !overview.sessions) redirect("/login");
  return (
    <div className="auth-account-page">
      <p className="auth-eyebrow">YOUR ACCOUNT</p>
      <h1>Security settings</h1>
      <p className="auth-account-lead">
        Review sign-in sessions and optional security controls.
      </p>
      <SecuritySettingsPanel
        user={overview.user}
        initialSessions={overview.sessions}
      />
    </div>
  );
}
