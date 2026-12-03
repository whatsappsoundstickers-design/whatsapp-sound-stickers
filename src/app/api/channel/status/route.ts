import { NextRequest, NextResponse } from "next/server";
import {
  channelJobKey,
  ChannelPublishRecord,
  channelRecordKey,
  getChannelPublisherConfig,
  signWorkerPayload,
} from "@/lib/whatsapp/channel-publisher";
import { isRedisConfigured, redisCommand } from "@/lib/storage/redis";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const cfg = getChannelPublisherConfig();
  const jobId = req.nextUrl.searchParams.get("jobId")?.trim();

  if (jobId) {
    if (!/^[A-Za-z0-9_-]{6,64}$/.test(jobId)) {
      return NextResponse.json({ error: "Invalid jobId" }, { status: 400 });
    }
    if (!cfg) {
      return NextResponse.json(
        { error: "Operator Channel worker is not configured." },
        { status: 503 }
      );
    }

    try {
      const ts = String(Math.floor(Date.now() / 1000));
      const sig = signWorkerPayload(cfg.workerSecret, ts, jobId);
      const res = await fetch(
        `${cfg.workerUrl}/job?id=${encodeURIComponent(jobId)}`,
        {
          headers: {
            "X-WSS-Timestamp": ts,
            "X-WSS-Signature": sig,
          },
          cache: "no-store",
        }
      );
      const json = (await res.json().catch(() => ({}))) as {
        state?: "published" | "queued" | "failed";
        position?: number;
        etaSeconds?: number;
        messageId?: string;
        serverId?: string;
        postUrl?: string;
        channelUrl?: string;
        fingerprint?: string;
        error?: string;
      };

      if (!res.ok) {
        return NextResponse.json(
          { error: json.error || `Worker returned HTTP ${res.status}` },
          { status: res.status === 404 ? 404 : 502 }
        );
      }

      let storedMeta: Partial<ChannelPublishRecord> = {};
      if (isRedisConfigured()) {
        const metaRaw = await redisCommand<string | null>([
          "GET",
          channelJobKey(jobId),
        ]);
        if (metaRaw) {
          try {
            storedMeta = JSON.parse(metaRaw) as Partial<ChannelPublishRecord>;
          } catch {
            // ignore corrupted metadata
          }
        }
      }

      const baseChannelUrl = json.channelUrl || storedMeta.channelUrl || cfg.channelUrl;

      if (json.state === "published") {
        const record: ChannelPublishRecord = {
          fingerprint: json.fingerprint || storedMeta.fingerprint || jobId,
          title: storedMeta.title || "Sound Sticker",
          emojis: storedMeta.emojis || ["🔊"],
          durationSec: storedMeta.durationSec || 5,
          channelUrl: baseChannelUrl,
          channelName: cfg.channelName,
          state: "published",
          messageId: json.messageId,
          serverId: json.serverId,
          jobId,
          publishedAt: new Date().toISOString(),
          alreadyPublished: false,
        };
        if (isRedisConfigured() && record.fingerprint !== jobId) {
          await redisCommand([
            "SET",
            channelRecordKey(record.fingerprint),
            JSON.stringify(record),
          ]);
        }
        return NextResponse.json(record);
      }

      return NextResponse.json({
        ...storedMeta,
        jobId,
        channelUrl: baseChannelUrl,
        channelName: cfg.channelName,
        state: json.state || "queued",
        position: json.position,
        etaSeconds: json.etaSeconds,
        ...(json.error ? { error: json.error } : {}),
      });
    } catch (err) {
      return NextResponse.json(
        {
          error:
            err instanceof Error ? err.message : "Failed to poll job status.",
        },
        { status: 502 }
      );
    }
  }

  if (!cfg) {
    return NextResponse.json({
      configured: false,
      workerOnline: false,
      channelUrl: process.env.WHATSAPP_CHANNEL_URL || null,
      channelName:
        process.env.WHATSAPP_CHANNEL_NAME || "WhatsApp Sound Stickers Channel",
      message:
        "Operator Channel worker is not configured on this server (set CHANNEL_WORKER_URL, CHANNEL_WORKER_SECRET, and WHATSAPP_CHANNEL_URL).",
    });
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(`${cfg.workerUrl}/health`, {
      signal: controller.signal,
      cache: "no-store",
    });
    clearTimeout(timer);

    if (!res.ok) {
      return NextResponse.json({
        configured: true,
        workerOnline: false,
        channelUrl: cfg.channelUrl || null,
        channelName: cfg.channelName,
        message: `Worker responded with HTTP ${res.status}.`,
      });
    }

    const data = (await res.json()) as {
      whatsappConnected?: boolean;
      sessionStatus?: string;
      hasQr?: boolean;
      lastStatusDetail?: string;
      channelUrl?: string;
    };

    const offlineMessage =
      data.sessionStatus === "qr_ready"
        ? "Worker reachable, awaiting operator WhatsApp Linked Devices QR link."
        : typeof data.lastStatusDetail === "string" && data.lastStatusDetail.trim()
          ? data.lastStatusDetail.trim()
          : "Worker reachable, but operator WhatsApp session is not connected yet.";

    return NextResponse.json({
      configured: true,
      workerOnline: Boolean(data.whatsappConnected),
      ...(data.sessionStatus ? { sessionStatus: data.sessionStatus } : {}),
      channelUrl: data.channelUrl || cfg.channelUrl || null,
      channelName: cfg.channelName,
      message: data.whatsappConnected
        ? "Operator WhatsApp Channel publisher is online."
        : offlineMessage,
    });
  } catch (err) {
    return NextResponse.json({
      configured: true,
      workerOnline: false,
      channelUrl: cfg.channelUrl || null,
      channelName: cfg.channelName,
      message:
        err instanceof Error
          ? `Could not reach Channel worker: ${err.message}`
          : "Could not reach Channel worker.",
    });
  }
}
