import type { Metadata } from "next";
import { AuthForm } from "@/features/auth/auth-forms";
export const metadata: Metadata = {
  title: "Forgot password",
  description: "Request password reset instructions for your ASSETIFY account.",
};
export default function ForgotPasswordPage() {
  return <AuthForm mode="forgot" />;
}
