import { NextRequest, NextResponse } from "next/server";
import {
  buildChannelPostUrl,
  channelJobKey,
  ChannelPublishRecord,
  channelRecordKey,
  getChannelPublisherConfig,
  signWorkerPayload,
} from "@/lib/whatsapp/channel-publisher";
import {
  computeContentFingerprint,
  validateBinarySignature,
  validateTextMetadata,
  verifyTurnstileToken,
} from "@/lib/moderation/validate";
import {
  checkRateLimit,
  isRedisConfigured,
  redisCommand,
} from "@/lib/storage/redis";
import { computeBase64Sha256 } from "@/lib/experimental/webp-exif";

export async function POST(req: NextRequest) {
  try {
    const cfg = getChannelPublisherConfig();
    if (!cfg) {
      return NextResponse.json(
        {
          error:
            "Operator Channel publisher is not configured on this server (missing CHANNEL_WORKER_URL / CHANNEL_WORKER_SECRET).",
        },
        { status: 503 }
      );
    }

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown-ip";

    // IP rate limit to protect the operator WhatsApp Channel from spam/bans
    const rate = await checkRateLimit(`wss:rl:channel:${ip}`, 15, 3600);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error:
            "Channel publish rate limit reached (max 15/hour). Please try again later.",
        },
        { status: 429 }
      );
    }

    const form = await req.formData();
    const channelConsent = form.get("channelConsent") === "true";
    if (!channelConsent) {
      return NextResponse.json(
        {
          error:
            "Explicit consent to publish to the public WhatsApp Channel is required.",
        },
        { status: 400 }
      );
    }

    const turnstileToken = form.get("turnstileToken") as string | null;
    if (!(await verifyTurnstileToken(turnstileToken, ip))) {
      return NextResponse.json(
        { error: "Turnstile verification failed." },
        { status: 403 }
      );
    }

    const title = String(form.get("title") || "Sound Sticker").trim();
    const category = String(form.get("category") || "Memes").trim();
    const durationSec = Number(form.get("durationSec") || 5);
    const emojisRaw = String(form.get("emojis") || '["🔊"]');

    const textCheck = validateTextMetadata({
      title,
      creatorName: "Channel",
      category,
    });
    if (!textCheck.ok) {
      return NextResponse.json({ error: textCheck.reason }, { status: 400 });
    }

    const webpFile = form.get("webp") as File | null;
    const oggFile = form.get("ogg") as File | null;
    if (!webpFile || !oggFile) {
      return NextResponse.json(
        { error: "Both animated sticker.webp and audio.ogg are required." },
        { status: 400 }
      );
    }

    if (webpFile.size > 980 * 1024 || oggFile.size > 1024 * 1024) {
      return NextResponse.json(
        {
          error:
            "Sticker WebP exceeds 980 KB or audio OGG exceeds 1 MB Channel limit.",
        },
        { status: 400 }
      );
    }

    const [webpBuf, oggBuf] = await Promise.all([
      Buffer.from(await webpFile.arrayBuffer()),
      Buffer.from(await oggFile.arrayBuffer()),
    ]);

    if (
      !validateBinarySignature(webpBuf, "webp") ||
      !validateBinarySignature(oggBuf, "ogg")
    ) {
      return NextResponse.json(
        { error: "Invalid WebP or OGG file signature." },
        { status: 400 }
      );
    }

    let emojis: string[] = ["🔊"];
    try {
      const parsed = JSON.parse(emojisRaw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        emojis = parsed.slice(0, 4).map(String);
      }
    } catch {
      // Fallback
    }

    const fingerprint = computeContentFingerprint(
      Buffer.concat([webpBuf, oggBuf])
    );

    // Return existing Channel post if this exact sticker+sound was already published
    if (isRedisConfigured()) {
      const existingRaw = await redisCommand<string | null>([
        "GET",
        channelRecordKey(fingerprint),
      ]);
      if (existingRaw) {
        try {
          const existing = JSON.parse(existingRaw) as ChannelPublishRecord;
          const postUrl =
            existing.postUrl ||
            buildChannelPostUrl(existing.channelUrl, existing.serverId);
          return NextResponse.json({
            ...existing,
            ...(postUrl ? { postUrl } : {}),
            state: "published",
            alreadyPublished: true,
          });
        } catch {
          // Proceed to re-publish if malformed
        }
      }
    }

    const soundSha256 = await computeBase64Sha256(new Uint8Array(oggBuf));

    const workerBodyJson = JSON.stringify({
      fingerprint,
      title,
      emojis,
      durationSec: Math.max(0.4, Math.min(10, durationSec)),
      soundSha256,
      webpBase64: webpBuf.toString("base64"),
      oggBase64: oggBuf.toString("base64"),
    });

    const timestampSec = String(Math.floor(Date.now() / 1000));
    const signature = signWorkerPayload(
      cfg.workerSecret,
      timestampSec,
      workerBodyJson
    );

    const workerRes = await fetch(`${cfg.workerUrl}/publish`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-WSS-Timestamp": timestampSec,
        "X-WSS-Signature": signature,
      },
      body: workerBodyJson,
      cache: "no-store",
    });

    const workerJson = (await workerRes.json().catch(() => ({}))) as {
      channelUrl?: string;
      messageId?: string;
      serverId?: string;
      postUrl?: string;
      state?: "published" | "queued" | "failed";
      jobId?: string;
      position?: number;
      etaSeconds?: number;
      alreadyPublished?: boolean;
      error?: string;
    };

    if (!workerRes.ok) {
      const status =
        workerRes.status === 429 || workerRes.status === 503
          ? workerRes.status
          : 502;
      return NextResponse.json(
        {
          error:
            workerJson.error ||
            `Channel worker failed (HTTP ${workerRes.status}).`,
        },
        { status }
      );
    }

    const baseChannelUrl = workerJson.channelUrl || cfg.channelUrl;
    const clampedDuration = Math.max(0.4, Math.min(10, durationSec));
    const postUrl =
      buildChannelPostUrl(baseChannelUrl, workerJson.serverId) ||
      workerJson.postUrl;

    if (workerJson.state === "queued" && workerJson.jobId) {
      const queuedRecord: ChannelPublishRecord = {
        fingerprint,
        title,
        emojis,
        durationSec: clampedDuration,
        channelUrl: baseChannelUrl,
        channelName: cfg.channelName,
        state: "queued",
        jobId: workerJson.jobId,
        position: workerJson.position,
        etaSeconds: workerJson.etaSeconds,
        publishedAt: new Date().toISOString(),
        alreadyPublished: false,
      };
      if (isRedisConfigured()) {
        await redisCommand([
          "SET",
          channelJobKey(workerJson.jobId),
          JSON.stringify(queuedRecord),
          "EX",
          3600,
        ]);
      }
      return NextResponse.json(queuedRecord, { status: 202 });
    }

    const record: ChannelPublishRecord = {
      fingerprint,
      title,
      emojis,
      durationSec: clampedDuration,
      channelUrl: baseChannelUrl,
      channelName: cfg.channelName,
      state: "published",
      messageId: workerJson.messageId,
      serverId: workerJson.serverId,
      postUrl,
      jobId: workerJson.jobId,
      publishedAt: new Date().toISOString(),
      alreadyPublished: Boolean(workerJson.alreadyPublished),
    };

    if (isRedisConfigured()) {
      await redisCommand([
        "SET",
        channelRecordKey(fingerprint),
        JSON.stringify(record),
      ]);
    }

    return NextResponse.json(record, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Channel publish request failed.",
      },
      { status: 500 }
    );
  }
}
