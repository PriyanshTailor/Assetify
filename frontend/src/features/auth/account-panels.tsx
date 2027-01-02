"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button, Checkbox, Input, Switch } from "@/components/ui";
import {
  revokeSession,
  setTwoFactorEnabled,
  updateAccountProfile,
  type AuthActionResult,
} from "@/features/auth/mock-adapter";

const profileSchema = z.object({
  fullName: z.string().trim().min(2, "Enter at least 2 characters.").max(100),
  phone: z.string().trim().max(30, "Use 30 characters or fewer."),
});
type ProfileValues = z.infer<typeof profileSchema>;
type AccountUser = {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  twoFactorEnabled: boolean;
};
type SessionView = {
  id: string;
  deviceLabel: string;
  createdAt: string;
  current: boolean;
};

export function AccountSettingsPanel({ user }: { user: AccountUser }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [failure, setFailure] = useState("");
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ProfileValues>({
    defaultValues: { fullName: user.fullName, phone: user.phone ?? "" },
  });
  const onSubmit = (values: ProfileValues) => {
    setFailure("");
    setMessage("");
    const parsed = profileSchema.safeParse(values);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === "fullName" || issue.path[0] === "phone")
          setError(issue.path[0], { type: "validate", message: issue.message });
      }
      return;
    }
    startTransition(async () => {
      const result = await updateAccountProfile(parsed.data);
      if (result.ok) setMessage(result.message);
      else setFailure(result.message);
    });
  };
  return (
    <div className="auth-account-card">
      <div className="auth-account-heading">
        <div>
          <p className="auth-eyebrow">ACCOUNT DETAILS</p>
          <h2>Your profile</h2>
          <p>Manage the details attached to your learning account.</p>
        </div>
        <Link className="auth-small-link" href="/account/security">
          Security settings <span aria-hidden="true">→</span>
        </Link>
      </div>
      <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="auth-field">
          <label htmlFor="account-name">Full name</label>
          <Input
            id="account-name"
            autoComplete="name"
            {...register("fullName")}
            aria-invalid={Boolean(errors.fullName)}
          />
          {errors.fullName && (
            <span className="auth-field-error">{errors.fullName.message}</span>
          )}
        </div>
        <div className="auth-field">
          <label htmlFor="account-email">Email address</label>
          <Input
            id="account-email"
            value={user.email}
            readOnly
            aria-describedby="account-email-note"
          />
          <span id="account-email-note" className="auth-field-hint">
            Email changes require a verified account flow.
          </span>
        </div>
        <div className="auth-field">
          <label htmlFor="account-phone">Phone (optional)</label>
          <Input
            id="account-phone"
            autoComplete="tel"
            {...register("phone")}
            aria-invalid={Boolean(errors.phone)}
          />
          {errors.phone && (
            <span className="auth-field-error">{errors.phone.message}</span>
          )}
        </div>
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save profile"}
        </Button>
        {message && (
          <p className="auth-success" role="status">
            {message}
          </p>
        )}
        {failure && (
          <p className="auth-failure" role="alert">
            {failure}
          </p>
        )}
      </form>
    </div>
  );
}

export function SecuritySettingsPanel({
  user,
  initialSessions,
}: {
  user: AccountUser;
  initialSessions: SessionView[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [twoFactor, setTwoFactor] = useState(user.twoFactorEnabled);
  const [sessions, setSessions] = useState(initialSessions);
  const [message, setMessage] = useState("");
  const [failure, setFailure] = useState("");
  const changeTwoFactor = (enabled: boolean) =>
    startTransition(async () => {
      const result = await setTwoFactorEnabled(enabled);
      if (result.ok) {
        setTwoFactor(enabled);
        setMessage(result.message);
        setFailure("");
      } else setFailure(result.message);
    });
  const revoke = (session: SessionView) =>
    startTransition(async () => {
      const result: AuthActionResult = await revokeSession(session.id);
      if (!result.ok) {
        setFailure(result.message);
        return;
      }
      setMessage(result.message);
      setSessions(result.sessions ?? []);
      if (session.current) {
        router.push("/session-expired?reason=revoked");
        router.refresh();
      }
    });
  return (
    <div className="auth-account-card">
      <div className="auth-account-heading">
        <div>
          <p className="auth-eyebrow">SECURITY</p>
          <h2>Protect your account</h2>
          <p>Review active sessions and optional two-factor controls.</p>
        </div>
        <Link className="auth-small-link" href="/account/settings">
          Account settings <span aria-hidden="true">→</span>
        </Link>
      </div>
      <section className="auth-security-option">
        <div>
          <h3>Two-factor authentication</h3>
          <p>
            Optional second-step authentication is shown in this mock. No
            authenticator or delivery provider is connected.
          </p>
        </div>
        <Switch
          checked={twoFactor}
          disabled={pending}
          onChange={changeTwoFactor}
          aria-label="Two-factor authentication"
        />
      </section>
      <section className="auth-session-list">
        <h3>Active sessions</h3>
        {sessions.length === 0 ? (
          <p className="auth-field-hint">
            There are no active sessions to show.
          </p>
        ) : (
          sessions.map((session) => (
            <article className="auth-session-row" key={session.id}>
              <div>
                <strong>
                  {session.deviceLabel}
                  {session.current && (
                    <span className="auth-current-session">This session</span>
                  )}
                </strong>
                <span>
                  Started{" "}
                  {new Date(session.createdAt)
                    .toISOString()
                    .slice(0, 16)
                    .replace("T", " ")}{" "}
                  UTC
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                disabled={pending}
                onClick={() => revoke(session)}
              >
                {session.current ? "Sign out" : "Revoke"}
              </Button>
            </article>
          ))
        )}
      </section>
      {message && (
        <p className="auth-success" role="status">
          {message}
        </p>
      )}
      {failure && (
        <p className="auth-failure" role="alert">
          {failure}
        </p>
      )}
    </div>
  );
}

export function LogoutLink() {
  return (
    <Link className="auth-logout-link" href="/logout">
      Sign out
    </Link>
  );
}

export function ConsentChoices({
  value,
  onChange,
}: {
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="auth-consent-row">
      <Checkbox
        checked={value}
        onChange={(event) => onChange(event.currentTarget.checked)}
      />
      Optional security setting: remember this device.
    </label>
  );
}
