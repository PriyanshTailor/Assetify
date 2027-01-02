import { redirect } from "next/navigation";
import { AuthenticatedShell } from "@/components/layout/authenticated-shell";
import { getAuthenticatedSession } from "@/features/auth/mock-adapter";

export const dynamic = "force-dynamic";

export default async function AccountLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await getAuthenticatedSession();
  if (!session) redirect("/login");
  return (
    <AuthenticatedShell
      user={{
        name: session.user.fullName,
        email: session.user.email,
        initials: session.user.fullName
          .split(/\s+/)
          .slice(0, 2)
          .map((part) => part[0])
          .join("")
          .toUpperCase(),
        role: session.user.role,
      }}
    >
      {children}
    </AuthenticatedShell>
  );
}
