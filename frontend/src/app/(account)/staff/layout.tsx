import { redirect } from "next/navigation";
import { getAuthenticatedSession } from "@/features/auth/mock-adapter";
import "@/app/admin.css";

export const dynamic = "force-dynamic";

export default async function StaffLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await getAuthenticatedSession();
  if (!session) redirect("/login");
  const role = (session.user as unknown as { role?: string }).role;
  if (role !== "admin" && role !== "content_editor") redirect("/dashboard?notice=staff-access-required");
  return children;
}
