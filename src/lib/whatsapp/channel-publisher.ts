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
  messageId?: string;
  publishedAt: string;
  alreadyPublished: boolean;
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
