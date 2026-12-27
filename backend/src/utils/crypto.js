import crypto from "node:crypto";
import bcrypt from "bcryptjs";

const SALT_ROUNDS = 10;

export async function hashPassword(password) {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash);
}

export function sha256(value) {
  return crypto.createHash("sha256").update(String(value)).digest("hex");
}

export function generateOtp6() {
  return String(crypto.randomInt(100000, 999999));
}

export function generateTokenHex(bytes = 32) {
  return crypto.randomBytes(bytes).toString("hex");
}

export function generateCode(prefix, year = new Date().getUTCFullYear()) {
  const rand = crypto.randomInt(1000, 9999);
  return `${prefix}-${year}-${rand}`;
}
