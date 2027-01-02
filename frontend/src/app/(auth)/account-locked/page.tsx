import Link from "next/link";
import { LockKeyhole } from "lucide-react";
export default function AccountLockedPage() {
  return (
    <div className="auth-card auth-message-card">
      <span className="auth-emblem">
        <LockKeyhole size={20} />
      </span>
      <p className="auth-eyebrow">TEMPORARY SECURITY HOLD</p>
      <h1>Sign-in is paused.</h1>
      <p>
        Too many unsuccessful attempts can temporarily lock sign-in. Wait before
        trying again, or reset your password if you need help.
      </p>
      <Link
        className="ui-button ui-button-primary ui-button-lg"
        href="/forgot-password"
      >
        Reset password <span aria-hidden="true">→</span>
      </Link>
      <Link className="auth-cancel" href="/login">
        Return to sign in
      </Link>
    </div>
  );
}
