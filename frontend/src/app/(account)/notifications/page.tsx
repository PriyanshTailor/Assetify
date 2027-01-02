import type { Metadata } from "next";
import Link from "next/link";
import { Bell, ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { getServerI18n } from "@/lib/i18n/server";

export const metadata: Metadata = {
  title: "Notifications",
  description: "Review learning and account updates for your profile.",
};

export default async function NotificationsPage() {
  const { extra } = await getServerI18n();
  const n = extra.notificationsPage;
  return (
    <div className="dashboard-home">
      <PageHeader
        eyebrow={n.eyebrow}
        title={n.title}
        description={n.description}
        actions={
          <Link href="/dashboard" className="ui-button ui-button-secondary">
            <ArrowLeft size={15} aria-hidden="true" /> {n.backToDashboard}
          </Link>
        }
      />
      <section className="dash-panel" aria-label={n.title}>
        <div className="dash-state-note">
          <span className="dash-state-icon" aria-hidden="true">
            <Bell size={18} />
          </span>
          <div>
            <strong>{n.emptyTitle}</strong>
            <p>{n.emptyDetail}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
