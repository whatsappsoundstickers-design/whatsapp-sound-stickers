import crypto from "crypto";

const BLOCKED_TERMS = [
  "porn",
  "xxx",
  "nsfw",
  "nude",
  "hentai",
  "casino",
  "betting",
  "viagra",
  "crypto-giveaway",
  "onlyfans",
];

const URL_REGEX = /(https?:\/\/|www\.|\.com\/|\.net\/|\.org\/|t\.me\/|bit\.ly)/i;

export function validateTextMetadata(params: {
  title: string;
  creatorName: string;
  category: string;
}): { ok: boolean; reason?: string } {
  const combined = `${params.title} ${params.creatorName} ${params.category}`.toLowerCase();

  if (params.title.trim().length < 2 || params.title.trim().length > 60) {
    return { ok: false, reason: "Title must be between 2 and 60 characters." };
  }
  if (URL_REGEX.test(combined)) {
    return { ok: false, reason: "Links and URLs are not allowed in titles or names." };
  }
  for (const term of BLOCKED_TERMS) {
    if (combined.includes(term)) {
      return { ok: false, reason: "Content violates community safety guidelines." };
    }
  }
  return { ok: true };
}

export function validateBinarySignature(
  bytes: Uint8Array,
  expectedKind: "mp4" | "webp" | "jpg" | "ogg"
): boolean {
  if (bytes.length < 12) return false;

  if (expectedKind === "jpg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }

  if (expectedKind === "ogg") {
    return (
      bytes[0] === 0x4f &&
      bytes[1] === 0x67 &&
      bytes[2] === 0x67 &&
      bytes[3] === 0x53
    );
  }

  if (expectedKind === "webp") {
    const riff = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
    const webp = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
    return riff === "RIFF" && webp === "WEBP";
  }

  if (expectedKind === "mp4") {
    const ftyp = String.fromCharCode(bytes[4], bytes[5], bytes[6], bytes[7]);
    return ftyp === "ftyp";
  }

  return false;
}

export function computeContentFingerprint(bytes: Uint8Array): string {
  return crypto.createHash("sha256").update(bytes).digest("hex");
}

export async function verifyTurnstileToken(
  token: string | null,
  remoteIp: string
): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    // Optional Turnstile: if not configured, allow submission cleanly
    return true;
  }
  if (!token) return false;

  const form = new URLSearchParams();
  form.set("secret", secret);
  form.set("response", token);
  if (remoteIp) form.set("remoteip", remoteIp);

  const res = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      body: form,
    }
  );
  if (!res.ok) return false;
  const data = (await res.json()) as { success?: boolean };
  return Boolean(data.success);
}
