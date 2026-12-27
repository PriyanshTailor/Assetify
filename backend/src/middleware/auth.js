import { getDb, toObjectId } from "../config/db.js";
import { verifyAccessToken } from "../utils/jwt.js";
import { AppError } from "../utils/response.js";

export async function requireAuth(req, _res, next) {
  try {
    const header = req.headers.authorization || "";
    if (!header.startsWith("Bearer ")) {
      return next(new AppError(401, "UNAUTHORIZED", "Missing or invalid Authorization header."));
    }
    const token = header.slice(7).trim();
    const payload = verifyAccessToken(token);
    const userId = toObjectId(payload.sub);
    if (!userId) {
      return next(new AppError(401, "UNAUTHORIZED", "Invalid token subject."));
    }
    const user = await getDb().collection("users").findOne(
      { _id: userId, deletedAt: null },
      { projection: { passwordHash: 0 } }
    );
    if (!user) {
      return next(new AppError(401, "UNAUTHORIZED", "User account no longer exists."));
    }
    if (user.status === "suspended") {
      return next(new AppError(403, "ACCOUNT_SUSPENDED", "This account has been suspended."));
    }
    req.user = user;
    return next();
  } catch (err) {
    return next(new AppError(401, "TOKEN_INVALID", "Access token is invalid or expired."));
  }
}

export async function optionalAuth(req, _res, next) {
  try {
    const header = req.headers.authorization || "";
    if (!header.startsWith("Bearer ")) return next();
    const payload = verifyAccessToken(header.slice(7).trim());
    const userId = toObjectId(payload.sub);
    if (!userId) return next();
    const user = await getDb().collection("users").findOne(
      { _id: userId, deletedAt: null, status: { $ne: "suspended" } },
      { projection: { passwordHash: 0 } }
    );
    if (user) req.user = user;
    return next();
  } catch {
    return next();
  }
}

export function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError(401, "UNAUTHORIZED", "Authentication required."));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(403, "FORBIDDEN", `Requires one of roles: ${allowedRoles.join(", ")}.`)
      );
    }
    return next();
  };
}
