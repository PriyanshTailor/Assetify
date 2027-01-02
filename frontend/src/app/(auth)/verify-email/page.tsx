import type { Metadata } from "next";
import { AuthForm } from "@/features/auth/auth-forms";
import { serverEnvironment } from "@/config/env";
export const metadata: Metadata = {
  title: "Verify your email",
  description: "Verify the email address for your ASSETIFY account.",
};
export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  const params = await searchParams;
  return (
    <AuthForm
      mode="verify"
      initialEmail={params.email ?? ""}
      mockEnabled={
        process.env.NODE_ENV === "development" &&
        serverEnvironment.AUTH_ADAPTER === "mock"
      }
    />
  );
}
