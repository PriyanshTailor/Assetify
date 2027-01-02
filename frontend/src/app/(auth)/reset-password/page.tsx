import type { Metadata } from "next";
import { AuthForm } from "@/features/auth/auth-forms";
import { serverEnvironment } from "@/config/env";
export const metadata: Metadata = {
  title: "Reset password",
  description: "Choose a new password for your ASSETIFY account.",
};
export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  const params = await searchParams;
  return (
    <AuthForm
      mode="reset"
      initialEmail={params.email ?? ""}
      mockEnabled={
        process.env.NODE_ENV === "development" &&
        serverEnvironment.AUTH_ADAPTER === "mock"
      }
    />
  );
}
