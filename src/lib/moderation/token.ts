import crypto from "crypto";

export const ADMIN_COOKIE_NAME = "wss_admin_session";

function getAdminSecrets(): { password: string; secret: string } | null {
  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!password || !secret) return null;
  return { password, secret };
}

export function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyAdminPassword(candidate: string): boolean {
  const cfg = getAdminSecrets();
  if (!cfg) return false;
  return timingSafeStringEqual(candidate, cfg.password);
}

export function createAdminSessionToken(): string {
  const cfg = getAdminSecrets();
  if (!cfg) {
    throw new Error("Admin credentials are not configured.");
  }
  const expiresAt = Date.now() + 1000 * 60 * 60 * 12; // 12h
  const payload = `${expiresAt}.${crypto.randomBytes(16).toString("hex")}`;
  const sig = crypto
    .createHmac("sha256", cfg.secret)
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifyAdminSessionToken(token: string | undefined): boolean {
  const cfg = getAdminSecrets();
  if (!cfg || !token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [expiresStr, nonce, sig] = parts;
  const expiresAt = Number(expiresStr);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) return false;

  const payload = `${expiresStr}.${nonce}`;
  const expectedSig = crypto
    .createHmac("sha256", cfg.secret)
    .update(payload)
    .digest("hex");

  return timingSafeStringEqual(sig, expectedSig);
}
