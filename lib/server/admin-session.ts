import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";

export const ADMIN_SESSION_COOKIE = "admin_session";
export const ADMIN_SESSION_MAX_AGE_SECONDS = 60 * 60 * 12;

function configuredSecret(name: "ADMIN_ACCESS_TOKEN" | "ADMIN_SESSION_SECRET"): string | null {
  const value = process.env[name];
  return value && value.length >= 32 ? value : null;
}

function signature(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function constantTimeEqual(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

export function isAdminAuthConfigured(): boolean {
  return Boolean(configuredSecret("ADMIN_ACCESS_TOKEN") && configuredSecret("ADMIN_SESSION_SECRET"));
}

export function verifyAdminAccessToken(candidate: unknown): boolean {
  const expected = configuredSecret("ADMIN_ACCESS_TOKEN");
  return typeof candidate === "string" && expected !== null && constantTimeEqual(candidate, expected);
}

export function createAdminSessionValue(now = Date.now()): string {
  const secret = configuredSecret("ADMIN_SESSION_SECRET");
  if (!secret) throw new Error("ADMIN_SESSION_SECRET must be set to at least 32 characters");

  const issuedAt = Math.floor(now / 1000);
  const expiresAt = issuedAt + ADMIN_SESSION_MAX_AGE_SECONDS;
  const payload = `${issuedAt}.${expiresAt}.${randomUUID()}`;
  return `${payload}.${signature(payload, secret)}`;
}

export function verifyAdminSessionValue(value: string | undefined, now = Date.now()): boolean {
  const secret = configuredSecret("ADMIN_SESSION_SECRET");
  if (!secret || !value) return false;

  const parts = value.split(".");
  if (parts.length !== 4) return false;

  const [issuedAtRaw, expiresAtRaw, nonce, providedSignature] = parts;
  const issuedAt = Number(issuedAtRaw);
  const expiresAt = Number(expiresAtRaw);
  const currentTime = Math.floor(now / 1000);

  if (
    !Number.isSafeInteger(issuedAt) ||
    !Number.isSafeInteger(expiresAt) ||
    !nonce ||
    issuedAt > currentTime ||
    expiresAt <= currentTime ||
    expiresAt - issuedAt !== ADMIN_SESSION_MAX_AGE_SECONDS
  ) {
    return false;
  }

  const payload = `${issuedAtRaw}.${expiresAtRaw}.${nonce}`;
  return constantTimeEqual(providedSignature, signature(payload, secret));
}
