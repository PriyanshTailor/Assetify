import type { Metadata } from "next";
import { AuthForm } from "@/features/auth/auth-forms";
export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your ASSETIFY learning account.",
};
export default function LoginPage() {
  return <AuthForm mode="login" />;
}
