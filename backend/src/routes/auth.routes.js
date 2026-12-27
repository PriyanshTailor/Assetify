import { Router } from "express";
import { z } from "zod";
import { getDb, toObjectId } from "../config/db.js";
import { env } from "../config/env.js";
import { validate } from "../middleware/validate.js";
import { requireAuth } from "../middleware/auth.js";
import { hashPassword, verifyPassword, sha256, generateOtp6, generateTokenHex, generateCode } from "../utils/crypto.js";
import { signAccessToken, signRefreshToken, verifyRefreshToken, refreshCookieOptions } from "../utils/jwt.js";
import { AppError, asyncHandler, sendSuccess, serializeDoc } from "../utils/response.js";

const router = Router();

const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().transform((v) => v.toLowerCase()),
  password: z.string().min(8).max(128),
  acceptedTerms: z.literal(true, { errorMap: () => ({ message: "You must accept Terms & educational scope." }) })
});

const loginSchema = z.object({
  email: z.string().trim().email().transform((v) => v.toLowerCase()),
  password: z.string().min(1)
});

const verifyEmailSchema = z.object({
  email: z.string().trim().email().transform((v) => v.toLowerCase()),
  code: z.string().trim().regex(/^\d{6}$/, "6-digit verification code required.")
});

const emailOnlySchema = z.object({
  email: z.string().trim().email().transform((v) => v.toLowerCase())
});

const resetPasswordSchema = z.object({
  token: z.string().min(16),
  newPassword: z.string().min(8).max(128)
});

router.post(
  "/register",
  validate(registerSchema),
  asyncHandler(async (req, res) => {
    const db = getDb();
    const { fullName, email, password } = req.body;
    const existing = await db.collection("users").findOne({ email });
    if (existing) throw new AppError(409, "EMAIL_EXISTS", "An account with this email already exists.");

    const now = new Date();
    const passwordHash = await hashPassword(password);
    const userDoc = {
      fullName,
      email,
      phone: null,
      avatarUrl: null,
      passwordHash,
      role: "learner",
      status: "pending_verification",
      twoFactorEnabled: false,
      timezone: "Asia/Kolkata",
      currency: "INR",
      onboardingStep: 0,
      onboardingCompletedAt: null,
      preferences: {
        language: "en",
        cityId: null,
        assetInterests: [],
        evaluationScale: null,
        mainGoal: null,
        comfortLevel: null,
        lowBandwidthMode: false
      },
      notificationPrefs: {
        emailEnabled: true,
        pushEnabled: true,
        regulatoryAlerts: true,
        scamAlerts: true,
        taskReminders: true,
        streakReminders: true
      },
      gamification: {
        xpTotal: 0,
        currentLevel: "rookie",
        streakDays: 0,
        longestStreakDays: 0,
        streakFreezesLeft: 0,
        lastActivityDate: null,
        badges: []
      },
      passportCode: generateCode("AST-PASS"),
      emailVerifiedAt: null,
      suspendedAt: null,
      suspendedReason: null,
      lastActiveAt: now,
      createdAt: now,
      updatedAt: now,
      deletedAt: null
    };

    const { insertedId } = await db.collection("users").insertOne(userDoc);
    await db.collection("user_consents").insertOne({
      userId: insertedId,
      consentType: "educational_scope",
      policyVersion: "2026-12-01",
      accepted: true,
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || null,
      grantedAt: now,
      revokedAt: null
    });

    const otp = generateOtp6();
    await db.collection("auth_verification_tokens").insertOne({
      userId: insertedId,
      emailSnapshot: email,
      purpose: "email_verify_otp",
      tokenHash: sha256(otp),
      attempts: 0,
      maxAttempts: 5,
      expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      consumedAt: null,
      createdAt: now
    });

    return sendSuccess(
      res,
      {
        userId: String(insertedId),
        email,
        status: "pending_verification",
        ...(env.NODE_ENV !== "production" && !env.RESEND_API_KEY ? { devOtp: otp } : {})
      },
      201
    );
  })
);

router.post(
  "/verify-email",
  validate(verifyEmailSchema),
  asyncHandler(async (req, res) => {
    const db = getDb();
    const { email, code } = req.body;
    const user = await db.collection("users").findOne({ email, deletedAt: null });
    if (!user) throw new AppError(404, "USER_NOT_FOUND", "Account not found.");

    const tokenDoc = await db.collection("auth_verification_tokens").findOne(
      { userId: user._id, purpose: "email_verify_otp", consumedAt: null },
      { sort: { createdAt: -1 } }
    );
    if (!tokenDoc || tokenDoc.expiresAt < new Date()) {
      throw new AppError(400, "OTP_EXPIRED", "Verification code expired. Request a new code.");
    }
    if (tokenDoc.attempts >= tokenDoc.maxAttempts) {
      throw new AppError(429, "OTP_ATTEMPTS_EXCEEDED", "Too many invalid attempts. Request a new code.");
    }
    if (tokenDoc.tokenHash !== sha256(code)) {
      await db.collection("auth_verification_tokens").updateOne({ _id: tokenDoc._id }, { $inc: { attempts: 1 } });
      throw new AppError(400, "OTP_INVALID", "Incorrect 6-digit verification code.");
    }

    const now = new Date();
    await db.collection("auth_verification_tokens").updateOne({ _id: tokenDoc._id }, { $set: { consumedAt: now } });
    await db.collection("users").updateOne(
      { _id: user._id },
      { $set: { status: "active", emailVerifiedAt: now, updatedAt: now } }
    );
    return sendSuccess(res, { verified: true, email });
  })
);

router.post(
  "/resend-otp",
  validate(emailOnlySchema),
  asyncHandler(async (req, res) => {
    const db = getDb();
    const user = await db.collection("users").findOne({ email: req.body.email, deletedAt: null });
    if (!user) return sendSuccess(res, { sent: true });
    const otp = generateOtp6();
    await db.collection("auth_verification_tokens").insertOne({
      userId: user._id,
      emailSnapshot: user.email,
      purpose: "email_verify_otp",
      tokenHash: sha256(otp),
      attempts: 0,
      maxAttempts: 5,
      expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      consumedAt: null,
      createdAt: new Date()
    });
    return sendSuccess(res, {
      sent: true,
      ...(env.NODE_ENV !== "production" && !env.RESEND_API_KEY ? { devOtp: otp } : {})
    });
  })
);

router.post(
  "/login",
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const db = getDb();
    const { email, password } = req.body;
    const user = await db.collection("users").findOne({ email, deletedAt: null });
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password.");
    }
    if (user.status === "suspended") {
      throw new AppError(403, "ACCOUNT_SUSPENDED", "This account has been suspended.");
    }

    const now = new Date();
    const sessionTokenHash = sha256(generateTokenHex());
    const expiresAt = new Date(Date.now() + env.JWT_REFRESH_TTL_DAYS * 86400000);
    const { insertedId: sessionId } = await db.collection("user_sessions").insertOne({
      userId: user._id,
      tokenHash: sessionTokenHash,
      refreshTokenHash: null,
      deviceId: req.headers["x-device-id"] || null,
      deviceLabel: req.headers["x-device-label"] || "Web Browser",
      userAgent: req.headers["user-agent"] || null,
      ipAddress: req.ip,
      lastUsedAt: now,
      expiresAt,
      revokedAt: null,
      createdAt: now
    });

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user._id, sessionId);
    await db.collection("user_sessions").updateOne(
      { _id: sessionId },
      { $set: { refreshTokenHash: sha256(refreshToken) } }
    );
    await db.collection("users").updateOne({ _id: user._id }, { $set: { lastActiveAt: now } });

    res.cookie("refreshToken", refreshToken, refreshCookieOptions());
    return sendSuccess(res, { accessToken, user: serializeDoc(user) });
  })
);

router.post(
  "/refresh",
  asyncHandler(async (req, res) => {
    const token = req.cookies?.refreshToken;
    if (!token) throw new AppError(401, "REFRESH_MISSING", "Refresh cookie missing.");
    let payload;
    try {
      payload = verifyRefreshToken(token);
    } catch {
      throw new AppError(401, "REFRESH_INVALID", "Refresh token invalid or expired.");
    }
    const db = getDb();
    const sessionId = toObjectId(payload.sid);
    const session = await db.collection("user_sessions").findOne({
      _id: sessionId,
      revokedAt: null,
      refreshTokenHash: sha256(token)
    });
    if (!session || session.expiresAt < new Date()) {
      throw new AppError(401, "SESSION_REVOKED", "Session expired or revoked.");
    }
    const user = await db.collection("users").findOne({ _id: session.userId, deletedAt: null });
    if (!user || user.status === "suspended") {
      throw new AppError(403, "ACCOUNT_UNAVAILABLE", "Account is unavailable.");
    }
    await db.collection("user_sessions").updateOne({ _id: session._id }, { $set: { lastUsedAt: new Date() } });
    return sendSuccess(res, { accessToken: signAccessToken(user) });
  })
);

router.post(
  "/logout",
  requireAuth,
  asyncHandler(async (req, res) => {
    const token = req.cookies?.refreshToken;
    if (token) {
      await getDb().collection("user_sessions").updateOne(
        { userId: req.user._id, refreshTokenHash: sha256(token) },
        { $set: { revokedAt: new Date() } }
      );
    }
    res.clearCookie("refreshToken", { path: "/api/v1/auth" });
    return sendSuccess(res, { loggedOut: true });
  })
);

router.post(
  "/forgot-password",
  validate(emailOnlySchema),
  asyncHandler(async (req, res) => {
    const db = getDb();
    const user = await db.collection("users").findOne({ email: req.body.email, deletedAt: null });
    let devToken;
    if (user) {
      devToken = generateTokenHex(24);
      await db.collection("auth_verification_tokens").insertOne({
        userId: user._id,
        emailSnapshot: user.email,
        purpose: "password_reset",
        tokenHash: sha256(devToken),
        attempts: 0,
        maxAttempts: 5,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        consumedAt: null,
        createdAt: new Date()
      });
    }
    return sendSuccess(res, {
      message: "If an account exists for that email, a reset link has been sent.",
      ...(devToken && env.NODE_ENV !== "production" && !env.RESEND_API_KEY ? { devResetToken: devToken } : {})
    });
  })
);

router.post(
  "/reset-password",
  validate(resetPasswordSchema),
  asyncHandler(async (req, res) => {
    const db = getDb();
    const tokenDoc = await db.collection("auth_verification_tokens").findOne({
      purpose: "password_reset",
      tokenHash: sha256(req.body.token),
      consumedAt: null
    });
    if (!tokenDoc || tokenDoc.expiresAt < new Date()) {
      throw new AppError(400, "RESET_TOKEN_INVALID", "Reset token is invalid or expired.");
    }
    const now = new Date();
    const passwordHash = await hashPassword(req.body.newPassword);
    await db.collection("users").updateOne({ _id: tokenDoc.userId }, { $set: { passwordHash, updatedAt: now } });
    await db.collection("auth_verification_tokens").updateOne({ _id: tokenDoc._id }, { $set: { consumedAt: now } });
    await db.collection("user_sessions").updateMany({ userId: tokenDoc.userId, revokedAt: null }, { $set: { revokedAt: now } });
    return sendSuccess(res, { passwordUpdated: true });
  })
);

router.get(
  "/sessions",
  requireAuth,
  asyncHandler(async (req, res) => {
    const sessions = await getDb()
      .collection("user_sessions")
      .find({ userId: req.user._id, revokedAt: null })
      .sort({ lastUsedAt: -1 })
      .toArray();
    return sendSuccess(res, serializeDoc(sessions));
  })
);

router.delete(
  "/sessions/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid session ID.");
    await getDb().collection("user_sessions").updateOne(
      { _id: id, userId: req.user._id },
      { $set: { revokedAt: new Date() } }
    );
    return sendSuccess(res, { revoked: true });
  })
);

export default router;
