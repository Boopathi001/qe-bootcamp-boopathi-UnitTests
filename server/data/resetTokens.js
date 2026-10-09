import { randomUUID } from "node:crypto";

export const RESET_TOKEN_TTL_MS = 60 * 60 * 1000;

// token -> { userId, expiresAt, used }
export const resetTokens = new Map();

export function createResetToken(userId, now = Date.now()) {
  const token = randomUUID();
  resetTokens.set(token, { userId, expiresAt: now + RESET_TOKEN_TTL_MS, used: false });
  return token;
}

// Returns { ok: true, record } or { ok: false, error }.
export function validateResetToken(token, now = Date.now()) {
  const record = typeof token === "string" ? resetTokens.get(token) : undefined;
  if (!record) return { ok: false, error: "Invalid reset token" };
  if (record.used) return { ok: false, error: "This reset token has already been used" };
  if (now > record.expiresAt) return { ok: false, error: "This reset token has expired" };
  return { ok: true, record };
}
