import Link from "next/link";
import { Clock3 } from "lucide-react";
export default async function SessionExpiredPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const params = await searchParams;
  const message =
    params.reason === "revoked"
      ? "This session was revoked. Sign in again to continue."
      : "Your session has expired. Sign in again to continue.";
  return (
    <div className="auth-card auth-message-card">
      <span className="auth-emblem">
        <Clock3 size={20} />
      </span>
      <p className="auth-eyebrow">SESSION ENDED</p>
      <h1>Let’s pick up safely.</h1>
      <p>{message}</p>
      <Link className="ui-button ui-button-primary ui-button-lg" href="/login">
        Sign in again <span aria-hidden="true">→</span>
      </Link>
    </div>
  );
}
