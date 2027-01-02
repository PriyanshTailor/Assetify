import type { Metadata } from "next";
import { AdminConsole } from "@/features/admin/admin-ui";
import "@/app/admin.css";
export const metadata: Metadata = { title: "Staff administration" };
export default function StaffPage() { return <AdminConsole section="overview" />; }
