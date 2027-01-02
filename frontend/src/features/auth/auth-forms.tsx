"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useForm, type FieldPath } from "react-hook-form";
import { z } from "zod";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";
import { Alert, Button, Checkbox, Input } from "@/components/ui";
import { useLanguage } from "@/components/providers/language-provider";
import {
  registerAccount,
  requestPasswordReset,
  resetPassword,
  resendVerification,
  signIn,
  verifyEmail,
  type AuthActionResult,
} from "@/features/auth/mock-adapter";

const passwordRule = z
  .string()
  .min(12, "Use at least 12 characters.")
  .max(128, "Use 128 characters or fewer.");
const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Enter your full name.").max(100),
    email: z.string().trim().email("Enter a valid email address."),
    phone: z.string().trim().max(30, "Use 30 characters or fewer."),
    password: passwordRule,
    confirmPassword: z.string(),
    termsAccepted: z.boolean().refine(Boolean, "Accept the terms to continue."),
    privacyAccepted: z
      .boolean()
      .refine(Boolean, "Accept the privacy policy to continue."),
    educationAccepted: z
      .boolean()
      .refine(Boolean, "Acknowledge the educational scope to continue."),
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });
const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});
const emailSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
});
const codeSchema = emailSchema.extend({
  code: z.string().regex(/^\d{6}$/, "Enter the six-digit code."),
});
const resetSchema = codeSchema
  .extend({ password: passwordRule, confirmPassword: z.string() })
  .refine((value) => value.password === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

type Values = {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  code: string;
  termsAccepted: boolean;
  privacyAccepted: boolean;
  educationAccepted: boolean;
};
type AuthMode = "login" | "register" | "verify" | "forgot" | "reset";
const defaults: Values = {
  fullName: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
  code: "",
  termsAccepted: false,
  privacyAccepted: false,
  educationAccepted: false,
};

function errorText(result: AuthActionResult) {
  return result.ok ? "" : result.message;
}

export function AuthForm({
  mode,
  initialEmail = "",
  mockEnabled = false,
}: {
  mode: AuthMode;
  initialEmail?: string;
  mockEnabled?: boolean;
}) {
  const router = useRouter();
  const { extra } = useLanguage();
  const a = extra.auth;
  const reduceMotion = useReducedMotion() === true;
  const [pending, startTransition] = useTransition();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [notice, setNotice] = useState("");
  const [failure, setFailure] = useState("");
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    getValues,
    formState: { errors },
  } = useForm<Values>({
    defaultValues: { ...defaults, email: initialEmail },
    mode: "onBlur",
  });
  const resolveSchema = (values: Values) =>
    mode === "register"
      ? registerSchema.safeParse(values)
      : mode === "login"
        ? loginSchema.safeParse(values)
        : mode === "reset"
          ? resetSchema.safeParse(values)
          : mode === "verify"
            ? codeSchema.safeParse(values)
            : emailSchema.safeParse(values);

  const onSubmit = (values: Values) => {
    clearErrors();
    setFailure("");
    setNotice("");
    const parsed = resolveSchema(values);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (typeof field === "string" && field in defaults)
          setError(field as FieldPath<Values>, {
            type: "validate",
            message: issue.message,
          });
      }
      return;
    }
    startTransition(async () => {
      let result: AuthActionResult;
      if (mode === "register") result = await registerAccount(values);
      else if (mode === "login") result = await signIn(values);
      else if (mode === "verify") result = await verifyEmail(values);
      else if (mode === "forgot")
        result = await requestPasswordReset(values.email);
      else result = await resetPassword(values);
      if (!result.ok) {
        setFailure(errorText(result));
        return;
      }
      setNotice(result.message);
      if (mode === "login" || mode === "verify") {
        router.push(
          (result.user?.onboardingStep ?? 0) < 6 ? "/onboarding" : "/dashboard",
        );
        router.refresh();
      }
      if (mode === "register")
        router.push(`/verify-email?email=${encodeURIComponent(values.email)}`);
      if (mode === "forgot")
        router.push(
          `/reset-password?email=${encodeURIComponent(values.email)}`,
        );
      if (mode === "reset") router.push("/login?reset=complete");
    });
  };

  const title = {
    login: a.loginTitle,
    register: a.registerTitle,
    verify: a.verifyTitle,
    forgot: a.forgotTitle,
    reset: a.resetTitle,
  }[mode];
  const copy = {
    login: a.loginCopy,
    register: a.registerCopy,
    verify: a.verifyCopy,
    forgot: a.forgotCopy,
    reset: a.resetCopy,
  }[mode];
  const passwordField = (
    name: "password" | "confirmPassword",
    label: string,
    autoComplete: string,
  ) => (
    <div className="auth-field">
      <label htmlFor={name}>{label}</label>
      <div className="auth-password-wrap">
        <Input
          id={name}
          type={passwordVisible ? "text" : "password"}
          autoComplete={autoComplete}
          {...register(name)}
          aria-invalid={Boolean(errors[name])}
          aria-describedby={errors[name] ? `${name}-error` : undefined}
        />
        <button
          type="button"
          className="auth-show-password"
          aria-label={passwordVisible ? a.hidePassword : a.showPassword}
          onClick={() => setPasswordVisible(!passwordVisible)}
        >
          {passwordVisible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
      {errors[name] && (
        <span id={`${name}-error`} className="auth-field-error">
          {errors[name]?.message}
        </span>
      )}
    </div>
  );
  const textField = (
    name: "fullName" | "email" | "phone" | "code",
    label: string,
    options: { type?: string; autoComplete?: string; hint?: string } = {},
  ) => (
    <div className="auth-field">
      <label htmlFor={name}>{label}</label>
      <Input
        id={name}
        type={options.type ?? "text"}
        autoComplete={options.autoComplete}
        inputMode={name === "code" ? "numeric" : undefined}
        maxLength={name === "code" ? 6 : undefined}
        {...register(name)}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={
          errors[name]
            ? `${name}-error`
            : options.hint
              ? `${name}-hint`
              : undefined
        }
      />
      {errors[name] && (
        <span id={`${name}-error`} className="auth-field-error">
          {errors[name]?.message}
        </span>
      )}
      {!errors[name] && options.hint && (
        <span id={`${name}-hint`} className="auth-field-hint">
          {options.hint}
        </span>
      )}
    </div>
  );

  return (
    <motion.div
      className={`auth-card${mode === "register" || mode === "reset" ? " auth-card-wide" : ""}`}
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.26, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="auth-card-heading">
        <span className="auth-emblem" aria-hidden="true">
          <LockKeyhole size={19} />
        </span>
        <h1>{title}</h1>
        <p>{copy}</p>
      </div>
      {failure && (
        <Alert title={a.errorTitle} tone="danger">
          {failure}
        </Alert>
      )}
      {notice && (
        <Alert title={a.nextStepTitle} tone="info">
          {notice}
        </Alert>
      )}
      <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        {mode === "register" && (
          <>
            <div className="auth-field-row">
              {textField("fullName", a.fullName, { autoComplete: "name" })}
              {textField("phone", a.phoneOptional, {
                type: "tel",
                autoComplete: "tel",
              })}
            </div>
            {textField("email", a.email, {
              type: "email",
              autoComplete: "email",
            })}
            <div className="auth-field-row">
              {passwordField("password", a.password, "new-password")}
              {passwordField(
                "confirmPassword",
                a.confirmPassword,
                "new-password",
              )}
            </div>
            <div className="auth-consents">
              <label>
                <Checkbox {...register("termsAccepted")} />{" "}
                <span>
                  {a.acceptTerms}{" "}
                  <Link href="/terms" target="_blank">
                    {a.termsLink}
                  </Link>
                  .
                </span>
              </label>
              {errors.termsAccepted && (
                <span className="auth-field-error">
                  {errors.termsAccepted.message}
                </span>
              )}
              <label>
                <Checkbox {...register("privacyAccepted")} />{" "}
                <span>
                  {a.acceptPrivacy}{" "}
                  <Link href="/privacy" target="_blank">
                    {a.privacyLink}
                  </Link>
                  .
                </span>
              </label>
              {errors.privacyAccepted && (
                <span className="auth-field-error">
                  {errors.privacyAccepted.message}
                </span>
              )}
              <label>
                <Checkbox {...register("educationAccepted")} />{" "}
                <span>{a.acceptEducation}</span>
              </label>
              {errors.educationAccepted && (
                <span className="auth-field-error">
                  {errors.educationAccepted.message}
                </span>
              )}
            </div>
          </>
        )}
        {mode === "login" && (
          <>
            {textField("email", a.email, {
              type: "email",
              autoComplete: "email",
            })}
            {passwordField("password", a.password, "current-password")}
            <div className="auth-inline-link">
              <Link href="/forgot-password">{a.forgotPassword}</Link>
              <Link href="/account-locked">{a.signInTrouble}</Link>
            </div>
          </>
        )}
        {mode === "verify" && (
          <>
            {textField("email", a.email, {
              type: "email",
              autoComplete: "email",
            })}
            {textField("code", a.code, {
              hint: mockEnabled
                ? "Development mock accepts any six digits; no code is sent or stored."
                : undefined,
            })}
          </>
        )}
        {mode === "forgot" &&
          textField("email", a.email, {
            type: "email",
            autoComplete: "email",
          })}
        {mode === "reset" && (
          <>
            <div className="auth-field-row">
              {textField("email", a.email, {
                type: "email",
                autoComplete: "email",
              })}
              {textField("code", a.resetCode, {
                hint: mockEnabled
                  ? "Dev mock accepts any 6 digits."
                  : undefined,
              })}
            </div>
            <div className="auth-field-row">
              {passwordField("password", a.newPassword, "new-password")}
              {passwordField(
                "confirmPassword",
                a.confirmNewPassword,
                "new-password",
              )}
            </div>
          </>
        )}
        <Button
          type="submit"
          size="lg"
          disabled={pending}
          className="auth-submit"
        >
          {pending
            ? a.pleaseWait
            : {
                login: a.signInCta,
                register: a.createAccountCta,
                verify: a.verifyCta,
                forgot: a.continueCta,
                reset: a.resetCta,
              }[mode]}
          <ArrowRight size={16} />
        </Button>
        {mode === "verify" && (
          <button
            type="button"
            className="auth-resend"
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                const result = await resendVerification(getValues("email"));
                if (result.ok) setNotice(result.message);
                else setFailure(result.message);
              })
            }
          >
            {a.resendCode}
          </button>
        )}
      </form>
      <div className="auth-switch">
        {mode === "login" ? (
          <>
            {a.newToAssetify}{" "}
            <Link href="/register">{a.createAccountCta}</Link>
          </>
        ) : mode === "register" ? (
          <>
            {a.alreadyHaveAccount}{" "}
            <Link href="/login">{a.signInCta}</Link>
          </>
        ) : (
          <Link href="/login">
            <ArrowLeft size={14} /> {a.returnToSignIn}
          </Link>
        )}
      </div>
      <div className="auth-security-note">
        <ShieldCheck size={15} />
        <span>{a.securityNotice}</span>
      </div>
    </motion.div>
  );
}

export function LogoutAction() {
  const router = useRouter();
  const { extra } = useLanguage();
  const a = extra.auth;
  const reduceMotion = useReducedMotion() === true;
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  return (
    <motion.div
      className="auth-card"
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.26, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="auth-card-heading">
        <span className="auth-emblem" aria-hidden="true">
          <LockKeyhole size={19} />
        </span>
        <h1>{a.logoutTitle}</h1>
        <p>{a.logoutCopy}</p>
      </div>
      <Button
        size="lg"
        disabled={pending}
        className="auth-submit"
        onClick={() =>
          startTransition(async () => {
            const { signOut } = await import("@/features/auth/mock-adapter");
            const result = await signOut();
            setMessage(result.message);
            router.push("/login");
            router.refresh();
          })
        }
      >
        {pending ? a.signingOut : a.signOutCta}
      </Button>
      {message && <p role="status">{message}</p>}
      <Link className="auth-cancel" href="/account/settings">
        {a.returnToAccount}
      </Link>
    </motion.div>
  );
}
