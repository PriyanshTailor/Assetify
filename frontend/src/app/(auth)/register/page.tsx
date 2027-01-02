import type { Metadata } from "next";
import { AuthForm } from "@/features/auth/auth-forms";
export const metadata: Metadata = {
  title: "Create an account",
  description: "Create an ASSETIFY account to begin learning.",
};
export default function RegisterPage() {
  return <AuthForm mode="register" />;
}
