import type { Metadata } from "next";
import { getAuthenticatedSession } from "@/features/auth/mock-adapter";
import { AccountSettingsPanel } from "@/features/auth/account-panels";
import { AppearancePreferencesPanel } from "@/features/settings/appearance-preferences";
export const metadata: Metadata = {
  title: "Account settings",
  description: "Manage your ASSETIFY account details.",
};
export default async function AccountSettingsPage() {
  const session = await getAuthenticatedSession();
  if (!session) return null;
  return (
    <div className="auth-account-page">
      <p className="auth-eyebrow">YOUR ACCOUNT</p>
      <h1>Account settings</h1>
      <p className="auth-account-lead">
        Manage your account details and security preferences.
      </p>
      <AccountSettingsPanel user={session.user} />
      <AppearancePreferencesPanel />
    </div>
  );
}
