import { AuthSiteShell } from "@/components/layout/auth-site-shell";

export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <AuthSiteShell>{children}</AuthSiteShell>;
}
