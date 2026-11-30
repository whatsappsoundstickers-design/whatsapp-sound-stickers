import crypto from "crypto";
import { timingSafeStringEqual } from "../moderation/token.ts";

export interface ChannelPublisherConfig {
  workerUrl: string;
  workerSecret: string;
  channelUrl: string;
  channelName: string;
}

export interface ChannelPublishRecord {
  fingerprint: string;
  title: string;
  emojis: string[];
  durationSec: number;
  channelUrl: string;
  channelName: string;
  state?: "published" | "queued" | "failed";
  messageId?: string;
  serverId?: string;
  postUrl?: string;
  jobId?: string;
  position?: number;
  etaSeconds?: number;
  publishedAt: string;
  alreadyPublished: boolean;
}

/**
 * Builds the direct WhatsApp Channel individual post deep link
 * (`https://whatsapp.com/channel/<inviteCode>/<serverId>`) when a valid
 * `serverId` is available so Forward jumps straight to the sticker post.
 */
export function buildChannelPostUrl(
  channelUrl: string,
  serverId?: string | null
): string | undefined {
  const rawUrl = String(channelUrl || "").trim();
  const cleanServerId = String(serverId || "").trim();
  if (!rawUrl) return undefined;
  if (!cleanServerId || !/^[0-9A-Za-z_-]{1,32}$/.test(cleanServerId)) {
    return undefined;
  }
  try {
    const parsed = new URL(rawUrl);
    const match = parsed.pathname.match(/^\/channel\/([A-Za-z0-9_-]{8,64})/);
    if (!parsed.hostname.endsWith("whatsapp.com") || !match) {
      return undefined;
    }
    return `https://whatsapp.com/channel/${match[1]}/${cleanServerId}`;
  } catch {
    return undefined;
  }
}

export function getForwardTargetUrl(record: {
  postUrl?: string;
  channelUrl?: string;
}): string | undefined {
  // WhatsApp iOS rejects `/channel/<code>/<serverId>` universal links on
  // audio-sticker updates ("This link couldn't be opened"), matching why
  // competitors keep `postUrl: null` and link directly to `channelUrl`.
  return record.channelUrl || undefined;
}

export function channelRecordKey(fingerprint: string): string {
  return `wss:channel:fp:${fingerprint}`;
}

export function channelJobKey(jobId: string): string {
  return `wss:channel:job:${jobId}`;
}

export function getChannelPublisherConfig(): ChannelPublisherConfig | null {
  const workerUrl = process.env.CHANNEL_WORKER_URL?.replace(/\/+$/, "");
  const workerSecret = process.env.CHANNEL_WORKER_SECRET;
  const channelUrl = process.env.WHATSAPP_CHANNEL_URL || "";
  const channelName =
    process.env.WHATSAPP_CHANNEL_NAME || "WhatsApp Sound Stickers Channel";

  if (!workerUrl || !workerSecret) {
    return null;
  }
  return {
    workerUrl,
    workerSecret,
    channelUrl,
    channelName,
  };
}

export function signWorkerPayload(
  secret: string,
  timestampSec: string,
  bodyJson: string
): string {
  return crypto
    .createHmac("sha256", secret)
    .update(`${timestampSec}.${bodyJson}`)
    .digest("hex");
}

export function verifyWorkerSignature(params: {
  secret: string;
  timestampSec: string;
  bodyJson: string;
  signatureHex: string;
  maxSkewSec?: number;
}): boolean {
  const ts = Number(params.timestampSec);
  if (!Number.isFinite(ts)) return false;
  const nowSec = Math.floor(Date.now() / 1000);
  const skew = params.maxSkewSec ?? 300;
  if (Math.abs(nowSec - ts) > skew) return false;

  const expected = signWorkerPayload(
    params.secret,
    params.timestampSec,
    params.bodyJson
  );
  return timingSafeStringEqual(params.signatureHex, expected);
}
