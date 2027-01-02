"use server";

import {
  createHash,
  randomBytes,
  randomUUID,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import { cookies } from "next/headers";
import { z } from "zod";
import { serverEnvironment } from "@/config/env";

const SESSION_COOKIE = "assetify_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7;
const MOCK_ENABLED =
  process.env.NODE_ENV === "development" &&
  serverEnvironment.AUTH_ADAPTER === "mock";

type MockUser = {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  passwordHash: string;
  passwordSalt: string;
  status: "pending_verification" | "active" | "suspended";
  failedAttempts: number;
  lockedUntil?: number;
  twoFactorEnabled: boolean;
  createdAt: number;
  onboardingStep: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  onboardingCompletedAt?: number;
  preferences: {
    language?: "en" | "hi" | "gu" | "mr" | "ta" | "kn";
    cityId?: string;
    assetInterests: string[];
    mainGoal?:
      | "evaluate_purchase"
      | "build_foundations"
      | "practise_sandbox"
      | "spot_red_flags";
    comfortLevel?:
      "curious_beginner" | "comfortable_basics" | "experienced_evaluator";
    lowBandwidthMode: boolean;
  };
};
type MockSession = {
  id: string;
  tokenHash: string;
  userId: string;
  createdAt: number;
  expiresAt: number;
  revokedAt?: number;
};
type MockVerification = {
  userId: string;
  emailSnapshot: string;
  purpose: "email_verify_otp" | "password_reset";
  tokenHash: string;
  attempts: number;
  maxAttempts: number;
  expiresAt: number;
  consumedAt?: number;
};
type MockConsent = {
  userId: string;
  consentType: "educational_scope" | "terms_of_service" | "privacy_policy";
  policyVersion: string;
  accepted: true;
  grantedAt: number;
  revokedAt?: number;
};
type OnboardingDraft = {
  currentStep: number;
  fullName: string;
  language: "en" | "hi" | "gu" | "mr" | "ta" | "kn";
  cityCode: string;
  assetInterests: string[];
  mainGoal:
    | "evaluate_purchase"
    | "build_foundations"
    | "practise_sandbox"
    | "spot_red_flags";
  comfortLevel:
    "curious_beginner" | "comfortable_basics" | "experienced_evaluator";
  pace: "light_20m" | "balanced_35m" | "deep_60m";
  educationalConsent: boolean;
  privacyConsent: boolean;
};
type RoadmapItem = {
  itemId: string;
  itemType:
    | "lesson"
    | "calculator"
    | "sandbox_scenario"
    | "deal_check"
    | "assessment"
    | "milestone";
  referenceId?: string;
  title: string;
  durationMinutes: number;
  isSelected: boolean;
  status: "pending";
  sortOrder: number;
};
type RoadmapPhase = {
  phaseCode: "days_1_30" | "days_31_60" | "days_61_90";
  title: string;
  summary: string;
  estimatedMinutes: number;
  items: RoadmapItem[];
};
type MockRoadmap = {
  id: string;
  userId: string;
  cityId?: string;
  assetInterestsSnapshot: string[];
  mainGoalSnapshot?: string;
  pace: OnboardingDraft["pace"];
  status: "draft" | "approved";
  phases: RoadmapPhase[];
  approvedAt?: number;
  createdAt: number;
  updatedAt: number;
};
type PublicUser = {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  twoFactorEnabled: boolean;
  role: "learner";
  onboardingStep: number;
  preferences: MockUser["preferences"];
};
type SafeSession = {
  id: string;
  deviceLabel: string;
  createdAt: string;
  current: boolean;
};
export type AuthActionResult =
  | { ok: true; message: string; user?: PublicUser; sessions?: SafeSession[] }
  | {
      ok: false;
      code:
        | "AUTH_UNAVAILABLE"
        | "INVALID_CREDENTIALS"
        | "ACCOUNT_LOCKED"
        | "INVALID_CODE"
        | "RATE_LIMITED"
        | "VALIDATION_ERROR"
        | "NOT_AUTHENTICATED";
      message: string;
    };

// This volatile store is strictly for local UI integration work. It is not a production auth service or MongoDB implementation.
const users = new Map<string, MockUser>();
const sessions = new Map<string, MockSession>();
const verificationRecords = new Map<string, MockVerification>();
const consents: MockConsent[] = [];
const rateBuckets = new Map<string, { count: number; windowStart: number }>();
const onboardingDrafts = new Map<string, OnboardingDraft>();
const roadmaps = new Map<string, MockRoadmap>();

const mockCities = [
  {
    id: "mock-city-pune",
    code: "pune",
    name: "Pune",
    stateName: "Maharashtra",
  },
  {
    id: "mock-city-bengaluru",
    code: "bengaluru",
    name: "Bengaluru",
    stateName: "Karnataka",
  },
  {
    id: "mock-city-mumbai",
    code: "mumbai",
    name: "Mumbai",
    stateName: "Maharashtra",
  },
  {
    id: "mock-city-hyderabad",
    code: "hyderabad",
    name: "Hyderabad",
    stateName: "Telangana",
  },
  {
    id: "mock-city-delhi-ncr",
    code: "delhi_ncr",
    name: "Delhi NCR",
    stateName: "Delhi / NCR",
  },
] as const;
const mockAssetClasses = [
  { code: "real_estate", name: "Real Estate" },
  { code: "automobiles", name: "Automobiles" },
  { code: "gold", name: "Gold" },
  { code: "luxury_goods", name: "Luxury Goods" },
  { code: "stocks", name: "Stocks" },
  { code: "mutual_funds", name: "Mutual Funds" },
  { code: "cryptocurrency", name: "Cryptocurrency" },
] as const;

const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  password: z.string().min(12).max(128),
  termsAccepted: z.literal(true),
  privacyAccepted: z.literal(true),
  educationAccepted: z.literal(true),
});
const credentialsSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
});
const codeSchema = z.object({
  email: z.string().trim().email().max(254),
  code: z.string().regex(/^\d{6}$/),
});
const resetSchema = codeSchema.extend({
  password: z.string().min(12).max(128),
});

function unavailable(): AuthActionResult {
  return {
    ok: false,
    code: "AUTH_UNAVAILABLE",
    message:
      "Authentication is not connected. Please try again after the service is available.",
  };
}
function normalizeEmail(email: string) {
  return email.trim().toLocaleLowerCase("en-US");
}
function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}
function createPasswordHash(
  password: string,
  salt = randomBytes(16).toString("hex"),
) {
  return { salt, hash: scryptSync(password, salt, 64).toString("hex") };
}
function verifyPassword(password: string, user: MockUser) {
  const actual = Buffer.from(
    createPasswordHash(password, user.passwordSalt).hash,
    "hex",
  );
  const expected = Buffer.from(user.passwordHash, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
function publicUser(user: MockUser): PublicUser {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    twoFactorEnabled: user.twoFactorEnabled,
    role: "learner",
    onboardingStep: user.onboardingStep,
    preferences: user.preferences,
  };
}
function withinRateLimit(key: string, limit = 6) {
  const now = Date.now();
  const existing = rateBuckets.get(key);
  if (!existing || now - existing.windowStart > 60_000) {
    rateBuckets.set(key, { count: 1, windowStart: now });
    return true;
  }
  if (existing.count >= limit) return false;
  existing.count += 1;
  return true;
}
function mockAllowed() {
  return MOCK_ENABLED;
}
async function setSessionCookie(sessionId: string, expiresAt: number) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, sessionId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(expiresAt),
  });
}
async function currentSession() {
  if (!mockAllowed()) return null;
  const cookieStore = await cookies();
  const cookieToken = cookieStore.get(SESSION_COOKIE)?.value;
  if (!cookieToken) return null;
  const session = sessions.get(digest(cookieToken));
  if (!session || session.revokedAt || session.expiresAt <= Date.now())
    return null;
  const user = [...users.values()].find(
    (candidate) => candidate.id === session.userId,
  );
  if (!user || user.status !== "active") return null;
  return { user, session };
}
async function beginSession(user: MockUser) {
  const now = Date.now();
  const cookieToken = randomBytes(32).toString("base64url");
  const session: MockSession = {
    id: randomUUID(),
    tokenHash: digest(cookieToken),
    userId: user.id,
    createdAt: now,
    expiresAt: now + SESSION_TTL_MS,
  };
  sessions.set(session.tokenHash, session);
  await setSessionCookie(cookieToken, session.expiresAt);
  user.failedAttempts = 0;
  return { user: publicUser(user), message: "You’re signed in." };
}
function sessionList(userId: string, currentId: string): SafeSession[] {
  return [...sessions.values()]
    .filter(
      (session) =>
        session.userId === userId &&
        !session.revokedAt &&
        session.expiresAt > Date.now(),
    )
    .map((session) => ({
      id: session.id,
      deviceLabel: "This browser",
      createdAt: new Date(session.createdAt).toISOString(),
      current: session.id === currentId,
    }));
}
function saveVerification(
  userId: string,
  purpose: MockVerification["purpose"],
) {
  const user = [...users.values()].find((candidate) => candidate.id === userId);
  if (!user) return;
  const record: MockVerification = {
    userId,
    emailSnapshot: user.email,
    purpose,
    tokenHash: digest(randomBytes(32).toString("base64url")),
    attempts: 0,
    maxAttempts: 5,
    expiresAt: Date.now() + 10 * 60_000,
  };
  verificationRecords.set(`${userId}:${purpose}`, record);
}

export async function registerAccount(
  input: unknown,
): Promise<AuthActionResult> {
  if (!mockAllowed()) return unavailable();
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success)
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Check the registration details and required acknowledgements.",
    };
  const email = normalizeEmail(parsed.data.email);
  if (!withinRateLimit(`register:${email}`, 4))
    return {
      ok: false,
      code: "RATE_LIMITED",
      message: "Too many attempts. Please wait and try again.",
    };
  if (users.has(email))
    return {
      ok: true,
      message:
        "If this address can be registered, a verification message will be available. Open email verification to continue.",
    };
  const password = createPasswordHash(parsed.data.password);
  const user: MockUser = {
    id: randomBytes(12).toString("hex"),
    fullName: parsed.data.fullName,
    email,
    ...(parsed.data.phone ? { phone: parsed.data.phone } : {}),
    passwordHash: password.hash,
    passwordSalt: password.salt,
    status: "pending_verification",
    failedAttempts: 0,
    twoFactorEnabled: false,
    createdAt: Date.now(),
    onboardingStep: 0,
    preferences: { assetInterests: [], lowBandwidthMode: false },
  };
  users.set(email, user);
  for (const consentType of [
    "terms_of_service",
    "privacy_policy",
    "educational_scope",
  ] as const)
    consents.push({
      userId: user.id,
      consentType,
      policyVersion: "development-preview",
      accepted: true,
      grantedAt: Date.now(),
    });
  saveVerification(user.id, "email_verify_otp");
  return {
    ok: true,
    message:
      "If this address can be registered, a verification message will be available. Open email verification to continue.",
  };
}

export async function signIn(input: unknown): Promise<AuthActionResult> {
  if (!mockAllowed()) return unavailable();
  const parsed = credentialsSchema.safeParse(input);
  if (!parsed.success)
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Enter a valid email address and password.",
    };
  const email = normalizeEmail(parsed.data.email);
  if (!withinRateLimit(`login:${email}`, 8))
    return {
      ok: false,
      code: "RATE_LIMITED",
      message: "Too many sign-in attempts. Please wait and try again.",
    };
  const user = users.get(email);
  if (user?.lockedUntil && user.lockedUntil > Date.now())
    return {
      ok: false,
      code: "INVALID_CREDENTIALS",
      message: "Email or password is incorrect.",
    };
  if (!user || !verifyPassword(parsed.data.password, user)) {
    if (user) {
      user.failedAttempts += 1;
      if (user.failedAttempts >= 6) user.lockedUntil = Date.now() + 15 * 60_000;
    }
    return {
      ok: false,
      code: "INVALID_CREDENTIALS",
      message: "Email or password is incorrect.",
    };
  }
  if (user.status === "pending_verification")
    return {
      ok: false,
      code: "INVALID_CREDENTIALS",
      message: "Email or password is incorrect.",
    };
  if (user.status !== "active")
    return {
      ok: false,
      code: "INVALID_CREDENTIALS",
      message: "Email or password is incorrect.",
    };
  return { ok: true, ...(await beginSession(user)) };
}

export async function verifyEmail(input: unknown): Promise<AuthActionResult> {
  if (!mockAllowed()) return unavailable();
  const parsed = codeSchema.safeParse(input);
  if (!parsed.success)
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Enter a valid email address and six-digit code.",
    };
  const email = normalizeEmail(parsed.data.email);
  if (!withinRateLimit(`verify:${email}`, 6))
    return {
      ok: false,
      code: "RATE_LIMITED",
      message: "Too many attempts. Please wait and try again.",
    };
  const user = users.get(email);
  const record = user && verificationRecords.get(`${user.id}:email_verify_otp`);
  if (
    !user ||
    !record ||
    record.consumedAt ||
    record.expiresAt <= Date.now() ||
    record.attempts >= record.maxAttempts
  ) {
    if (record) record.attempts += 1;
    return {
      ok: false,
      code: "INVALID_CODE",
      message:
        "That code is invalid or expired. Request a new one and try again.",
    };
  }
  record.consumedAt = Date.now();
  user.status = "active";
  return { ok: true, ...(await beginSession(user)) };
}

export async function resendVerification(
  emailInput: string,
): Promise<AuthActionResult> {
  if (!mockAllowed()) return unavailable();
  const parsed = z.string().trim().email().safeParse(emailInput);
  if (!parsed.success)
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Enter a valid email address.",
    };
  const email = normalizeEmail(parsed.data);
  if (!withinRateLimit(`resend:${email}`, 3))
    return {
      ok: false,
      code: "RATE_LIMITED",
      message: "Please wait before requesting another code.",
    };
  const user = users.get(email);
  if (user && user.status === "pending_verification")
    saveVerification(user.id, "email_verify_otp");
  return {
    ok: true,
    message: "If that address needs verification, a new code is available.",
  };
}

export async function requestPasswordReset(
  emailInput: string,
): Promise<AuthActionResult> {
  if (!mockAllowed()) return unavailable();
  const parsed = z.string().trim().email().safeParse(emailInput);
  if (!parsed.success)
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Enter a valid email address.",
    };
  const email = normalizeEmail(parsed.data);
  if (!withinRateLimit(`reset-request:${email}`, 3))
    return {
      ok: false,
      code: "RATE_LIMITED",
      message: "Please wait before requesting another reset code.",
    };
  const user = users.get(email);
  if (user && user.status === "active")
    saveVerification(user.id, "password_reset");
  return {
    ok: true,
    message:
      "If an account matches that address, reset instructions are available.",
  };
}

export async function resetPassword(input: unknown): Promise<AuthActionResult> {
  if (!mockAllowed()) return unavailable();
  const parsed = resetSchema.safeParse(input);
  if (!parsed.success)
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Check the email, code and new password.",
    };
  const email = normalizeEmail(parsed.data.email);
  if (!withinRateLimit(`reset:${email}`, 5))
    return {
      ok: false,
      code: "RATE_LIMITED",
      message: "Too many attempts. Please request a new code later.",
    };
  const user = users.get(email);
  const record = user && verificationRecords.get(`${user.id}:password_reset`);
  if (
    !user ||
    !record ||
    record.consumedAt ||
    record.expiresAt <= Date.now() ||
    record.attempts >= record.maxAttempts
  ) {
    if (record) record.attempts += 1;
    return {
      ok: false,
      code: "INVALID_CODE",
      message:
        "That reset code is invalid or expired. Request a new one and try again.",
    };
  }
  record.consumedAt = Date.now();
  const password = createPasswordHash(parsed.data.password);
  user.passwordHash = password.hash;
  user.passwordSalt = password.salt;
  user.failedAttempts = 0;
  user.lockedUntil = undefined;
  for (const session of sessions.values())
    if (session.userId === user.id) session.revokedAt = Date.now();
  return {
    ok: true,
    message: "Your password was reset. Sign in with the new password.",
  };
}

export async function signOut(): Promise<AuthActionResult> {
  const cookieStore = await cookies();
  if (!mockAllowed()) {
    cookieStore.delete(SESSION_COOKIE);
    return unavailable();
  }
  const cookieToken = cookieStore.get(SESSION_COOKIE)?.value;
  if (cookieToken) {
    const session = sessions.get(digest(cookieToken));
    if (session) session.revokedAt = Date.now();
  }
  cookieStore.delete(SESSION_COOKIE);
  return { ok: true, message: "You’ve signed out." };
}

export async function getAuthenticatedSession() {
  const active = await currentSession();
  if (!active) return null;
  return {
    user: publicUser(active.user),
    expiresAt: new Date(active.session.expiresAt).toISOString(),
  };
}

export async function getSecurityOverview(): Promise<AuthActionResult> {
  if (!mockAllowed()) return unavailable();
  const active = await currentSession();
  if (!active)
    return {
      ok: false,
      code: "NOT_AUTHENTICATED",
      message: "Sign in to manage account security.",
    };
  return {
    ok: true,
    message: "Security settings loaded.",
    user: publicUser(active.user),
    sessions: sessionList(active.user.id, active.session.id),
  };
}

export async function revokeSession(
  sessionIdInput: string,
): Promise<AuthActionResult> {
  if (!mockAllowed()) return unavailable();
  const active = await currentSession();
  if (!active)
    return {
      ok: false,
      code: "NOT_AUTHENTICATED",
      message: "Sign in to manage account security.",
    };
  const sessionId = z.string().min(20).max(100).safeParse(sessionIdInput);
  if (!sessionId.success)
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: "That session could not be identified.",
    };
  const session = [...sessions.values()].find(
    (candidate) => candidate.id === sessionId.data,
  );
  if (!session || session.userId !== active.user.id)
    return {
      ok: false,
      code: "NOT_AUTHENTICATED",
      message: "That session is no longer available.",
    };
  session.revokedAt = Date.now();
  if (session.id === active.session.id) {
    const cookieStore = await cookies();
    cookieStore.delete(SESSION_COOKIE);
  }
  return {
    ok: true,
    message: "The selected session was revoked.",
    sessions: sessionList(active.user.id, active.session.id),
  };
}

export async function setTwoFactorEnabled(
  enabled: boolean,
): Promise<AuthActionResult> {
  if (!mockAllowed()) return unavailable();
  const active = await currentSession();
  if (!active)
    return {
      ok: false,
      code: "NOT_AUTHENTICATED",
      message: "Sign in to manage account security.",
    };
  if (typeof enabled !== "boolean")
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Choose a valid two-factor setting.",
    };
  active.user.twoFactorEnabled = enabled;
  return {
    ok: true,
    message: enabled
      ? "Two-factor authentication is enabled in this development preview."
      : "Two-factor authentication is disabled in this development preview.",
    user: publicUser(active.user),
  };
}

export async function updateAccountProfile(
  input: unknown,
): Promise<AuthActionResult> {
  if (!mockAllowed()) return unavailable();
  const active = await currentSession();
  if (!active)
    return {
      ok: false,
      code: "NOT_AUTHENTICATED",
      message: "Sign in to update account settings.",
    };
  const parsed = z
    .object({
      fullName: z.string().trim().min(2).max(100),
      phone: z.string().trim().max(30).optional().or(z.literal("")),
    })
    .safeParse(input);
  if (!parsed.success)
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Check the name and phone details.",
    };
  active.user.fullName = parsed.data.fullName;
  active.user.phone = parsed.data.phone || undefined;
  return {
    ok: true,
    message: "Account details updated in this development preview.",
    user: publicUser(active.user),
  };
}

const onboardingSchema = z.object({
  currentStep: z.number().int().min(0).max(10),
  fullName: z.string().trim().min(2).max(100),
  language: z.enum(["en", "hi", "gu", "mr", "ta", "kn"]),
  cityCode: z
    .string()
    .max(40)
    .refine(
      (value) => value === "" || mockCities.some((city) => city.code === value),
    ),
  assetInterests: z
    .array(
      z.enum([
        "real_estate",
        "automobiles",
        "gold",
        "luxury_goods",
        "stocks",
        "mutual_funds",
        "cryptocurrency",
      ]),
    )
    .max(7),
  mainGoal: z.enum([
    "evaluate_purchase",
    "build_foundations",
    "practise_sandbox",
    "spot_red_flags",
  ]),
  comfortLevel: z.enum([
    "curious_beginner",
    "comfortable_basics",
    "experienced_evaluator",
  ]),
  pace: z.enum(["light_20m", "balanced_35m", "deep_60m"]),
  educationalConsent: z.boolean(),
  privacyConsent: z.boolean(),
});

function onboardingStageForStep(step: number): 0 | 1 | 2 | 3 | 4 | 5 {
  if (step <= 0) return 0;
  if (step <= 3) return 1;
  if (step === 4) return 2;
  if (step === 5) return 3;
  if (step === 6) return 4;
  return 5;
}

function defaultOnboardingDraft(
  user: MockUser,
  currentStep = 0,
): OnboardingDraft {
  return {
    currentStep,
    fullName: user.fullName,
    language: user.preferences.language ?? "en",
    cityCode:
      mockCities.find((city) => city.id === user.preferences.cityId)?.code ??
      "",
    assetInterests: [...user.preferences.assetInterests],
    mainGoal: user.preferences.mainGoal ?? "build_foundations",
    comfortLevel: user.preferences.comfortLevel ?? "curious_beginner",
    pace: roadmaps.get(user.id)?.pace ?? "balanced_35m",
    educationalConsent: consents.some(
      (consent) =>
        consent.userId === user.id &&
        consent.consentType === "educational_scope" &&
        consent.accepted &&
        !consent.revokedAt,
    ),
    privacyConsent: consents.some(
      (consent) =>
        consent.userId === user.id &&
        consent.consentType === "privacy_policy" &&
        consent.accepted &&
        !consent.revokedAt,
    ),
  };
}

function recordOnboardingConsent(
  userId: string,
  consentType: MockConsent["consentType"],
) {
  const alreadyAccepted = consents.some(
    (consent) =>
      consent.userId === userId &&
      consent.consentType === consentType &&
      consent.accepted &&
      !consent.revokedAt,
  );
  if (!alreadyAccepted)
    consents.push({
      userId,
      consentType,
      policyVersion: "onboarding-preview-v1",
      accepted: true,
      grantedAt: Date.now(),
    });
}

export async function getOnboardingData() {
  if (!mockAllowed())
    return {
      ok: false as const,
      message: "Onboarding data is not connected to an authentication backend.",
    };
  const active = await currentSession();
  if (!active)
    return { ok: false as const, message: "Sign in to continue onboarding." };
  const stageToWizardStep = [0, 1, 4, 5, 6, 7, 10] as const;
  const draft =
    onboardingDrafts.get(active.user.id) ??
    defaultOnboardingDraft(
      active.user,
      stageToWizardStep[active.user.onboardingStep],
    );
  return {
    ok: true as const,
    user: publicUser(active.user),
    draft,
    cities: mockCities,
    assetClasses: mockAssetClasses,
    roadmap: roadmaps.get(active.user.id) ?? null,
    isDevelopmentMock: true as const,
  };
}

export async function saveOnboardingProgress(input: unknown) {
  if (!mockAllowed())
    return {
      ok: false as const,
      message:
        "Onboarding saving is not connected to an authentication backend.",
    };
  const active = await currentSession();
  if (!active)
    return {
      ok: false as const,
      message: "Your session has ended. Sign in to continue.",
    };
  const parsed = onboardingSchema.safeParse(input);
  if (!parsed.success)
    return {
      ok: false as const,
      message:
        "Some onboarding details need attention before they can be saved.",
    };
  const draft = parsed.data;
  if (
    draft.currentStep >= 8 &&
    (!draft.educationalConsent || !draft.privacyConsent)
  )
    return {
      ok: false as const,
      message:
        "Accept the educational and privacy acknowledgements to continue.",
    };
  active.user.fullName = draft.fullName;
  const selectedCity = mockCities.find((city) => city.code === draft.cityCode);
  active.user.preferences = {
    language: draft.language,
    ...(selectedCity ? { cityId: selectedCity.id } : {}),
    assetInterests: draft.assetInterests,
    mainGoal: draft.mainGoal,
    comfortLevel: draft.comfortLevel,
    lowBandwidthMode: active.user.preferences.lowBandwidthMode,
  };
  active.user.onboardingStep = onboardingStageForStep(draft.currentStep);
  onboardingDrafts.set(active.user.id, draft);
  if (draft.currentStep >= 8) {
    recordOnboardingConsent(active.user.id, "educational_scope");
    recordOnboardingConsent(active.user.id, "privacy_policy");
  }
  const existing = roadmaps.get(active.user.id);
  if (existing) {
    existing.cityId = active.user.preferences.cityId;
    existing.assetInterestsSnapshot = [...draft.assetInterests];
    existing.mainGoalSnapshot = draft.mainGoal;
    existing.pace = draft.pace;
    existing.updatedAt = Date.now();
  }
  return {
    ok: true as const,
    message: "Your progress is saved.",
    savedStep: draft.currentStep,
    onboardingStep: active.user.onboardingStep,
  };
}

function roadmapPhases(
  draft: OnboardingDraft,
  paceMinutes: number,
): RoadmapPhase[] {
  const interestNames = draft.assetInterests
    .map(
      (code) =>
        mockAssetClasses.find((assetClass) => assetClass.code === code)?.name,
    )
    .filter(Boolean);
  const focus = interestNames.length
    ? interestNames.slice(0, 2).join(" and ")
    : "a range of asset classes";
  const goalLabel = {
    evaluate_purchase: "evaluate a purchase",
    build_foundations: "build foundations",
    practise_sandbox: "practise in the sandbox",
    spot_red_flags: "spot red flags",
  }[draft.mainGoal];
  const makeItems = (
    phase: number,
    items: Array<Pick<RoadmapItem, "itemType" | "title">>,
  ): RoadmapItem[] =>
    items.map((item, index) => ({
      itemId: `mock-p${phase}-i${index + 1}`,
      itemType: item.itemType,
      title: item.title,
      durationMinutes: paceMinutes,
      isSelected: true,
      status: "pending",
      sortOrder: index + 1,
    }));
  return [
    {
      phaseCode: "days_1_30",
      title: "Build the foundations",
      summary: `Start with core concepts for ${focus} and create a steady rhythm toward your goal to ${goalLabel}.`,
      estimatedMinutes: paceMinutes,
      items: makeItems(1, [
        { itemType: "lesson", title: "Asset literacy foundations" },
        { itemType: "lesson", title: "Understand risk and uncertainty" },
        { itemType: "milestone", title: "Set a learning rhythm" },
      ]),
    },
    {
      phaseCode: "days_31_60",
      title: "Practise with context",
      summary:
        "Explore assumptions and trade-offs through guided educational practice.",
      estimatedMinutes: paceMinutes,
      items: makeItems(2, [
        { itemType: "lesson", title: "Compare how assets work" },
        { itemType: "sandbox_scenario", title: "Try a simulated scenario" },
        { itemType: "calculator", title: "Review a worked example" },
      ]),
    },
    {
      phaseCode: "days_61_90",
      title: "Evaluate and reflect",
      summary:
        "Bring concepts together, identify open questions and review your reasoning.",
      estimatedMinutes: paceMinutes,
      items: makeItems(3, [
        { itemType: "deal_check", title: "Practise a due-diligence checklist" },
        { itemType: "lesson", title: "Reflect on a decision" },
        { itemType: "assessment", title: "Complete a foundations review" },
      ]),
    },
  ];
}

export async function generateDevelopmentRoadmap() {
  if (!mockAllowed())
    return {
      ok: false as const,
      message: "Roadmap generation requires the first-party backend.",
    };
  const active = await currentSession();
  if (!active)
    return {
      ok: false as const,
      message: "Your session has ended. Sign in to continue.",
    };
  const draft =
    onboardingDrafts.get(active.user.id) ?? defaultOnboardingDraft(active.user);
  if (!draft.educationalConsent || !draft.privacyConsent)
    return {
      ok: false as const,
      message: "Complete the required consent step first.",
    };
  const minutes = { light_20m: 20, balanced_35m: 35, deep_60m: 60 }[draft.pace];
  const previous = roadmaps.get(active.user.id);
  const roadmap: MockRoadmap = {
    id: previous?.id ?? randomUUID(),
    userId: active.user.id,
    cityId: active.user.preferences.cityId,
    assetInterestsSnapshot: [...draft.assetInterests],
    mainGoalSnapshot: draft.mainGoal,
    pace: draft.pace,
    status: previous?.status === "approved" ? "approved" : "draft",
    phases: roadmapPhases(draft, minutes),
    createdAt: previous?.createdAt ?? Date.now(),
    updatedAt: Date.now(),
  };
  roadmaps.set(active.user.id, roadmap);
  return {
    ok: true as const,
    roadmap,
    message:
      "A deterministic development preview roadmap is ready. It was not generated by AI.",
  };
}

export async function approveDevelopmentOnboarding() {
  if (!mockAllowed())
    return {
      ok: false as const,
      message: "Onboarding completion requires the first-party backend.",
    };
  const active = await currentSession();
  if (!active)
    return {
      ok: false as const,
      message: "Your session has ended. Sign in to continue.",
    };
  const roadmap = roadmaps.get(active.user.id);
  const draft = onboardingDrafts.get(active.user.id);
  if (!roadmap || !draft || !draft.educationalConsent || !draft.privacyConsent)
    return {
      ok: false as const,
      message: "Review your roadmap and required consent before finishing.",
    };
  roadmap.status = "approved";
  roadmap.approvedAt = Date.now();
  roadmap.updatedAt = Date.now();
  active.user.onboardingStep = 6;
  active.user.onboardingCompletedAt = Date.now();
  onboardingDrafts.set(active.user.id, { ...draft, currentStep: 10 });
  return {
    ok: true as const,
    message: "Your onboarding is complete.",
    user: publicUser(active.user),
  };
}
