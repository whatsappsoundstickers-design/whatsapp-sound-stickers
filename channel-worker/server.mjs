import http from "node:http";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import makeWASocket, {
  DisconnectReason,
  fetchLatestBaileysVersion,
  fetchLatestWaWebVersion,
  generateMessageIDV2,
  prepareWAMessageMedia,
  useMultiFileAuthState,
} from "@whiskeysockets/baileys";
import qrcodeTerminal from "qrcode-terminal";
import QRCode from "qrcode";
import { encodeAudioStickerMessage } from "./audio-sticker.mjs";
import { buildChannelPostUrl, createPublishQueue } from "./publish-queue.mjs";

/**
 * ISOLATED PERSISTENT OPERATOR WORKER — WhatsApp Channel Sticker Publisher
 *
 * IMPORTANT RISK & ARCHITECTURE NOTES:
 * 1. Runs ONLY on a persistent VPS / container (Railway, Fly.io, Render, etc.).
 * 2. Authenticates ONE operator-owned WhatsApp account via QR (in logs or /qr?secret=...)
 *    (end-users NEVER connect or authenticate their WhatsApp accounts).
 * 3. Unofficial WhatsApp Web protocol automation violates WhatsApp Terms of Service
 *    and carries account/Channel ban risk if spam or abusive content is posted.
 */

const PORT = Number(process.env.PORT || 4001);
const WORKER_SECRET = process.env.CHANNEL_WORKER_SECRET || "";
const CHANNEL_JID = process.env.WHATSAPP_CHANNEL_JID || "";
const CHANNEL_URL = process.env.WHATSAPP_CHANNEL_URL || "";
const AUTH_DIR = process.env.AUTH_STATE_DIR || path.resolve("./auth_state");

if (!WORKER_SECRET) {
  console.error("FATAL: CHANNEL_WORKER_SECRET is required.");
  process.exit(1);
}

let sock = null;
let whatsappConnected = false;
let resolvedChannelJid = CHANNEL_JID;
let latestQrString = null;
let lastQrUpdatedAt = null;
let sessionStatus = "starting";
let lastStatusDetail = "Initializing WhatsApp session...";
let activeWaWebVersion = null;
let lastKnownWaWebVersion = null;
let sessionGeneration = 0;
let reconnectTimer = null;
let consecutive405Count = 0;

function formatVersion(version) {
  return Array.isArray(version) ? version.join(".") : "default";
}

async function resolveWhatsAppWebVersion() {
  const envOverride = (process.env.WA_WEB_VERSION || "").trim();
  const envMatch = envOverride.match(/^(\d+)[.,](\d+)[.,](\d+)$/);
  if (envMatch) {
    return {
      version: [Number(envMatch[1]), Number(envMatch[2]), Number(envMatch[3])],
      source: "env",
    };
  }

  try {
    const waWeb = await fetchLatestWaWebVersion({ timeout: 10000 });
    if (waWeb?.isLatest && Array.isArray(waWeb?.version)) {
      lastKnownWaWebVersion = waWeb.version;
      return { version: waWeb.version, source: "wa-web" };
    }
    console.warn(
      "[Operator Worker] fetchLatestWaWebVersion returned stale/fallback:",
      waWeb?.error?.message || waWeb?.error || "isLatest=false"
    );
  } catch (err) {
    console.warn(
      "[Operator Worker] fetchLatestWaWebVersion error:",
      err?.message || err
    );
  }

  if (Array.isArray(lastKnownWaWebVersion)) {
    return { version: lastKnownWaWebVersion, source: "wa-web-cached" };
  }

  try {
    const baileysVer = await fetchLatestBaileysVersion({ timeout: 8000 });
    if (baileysVer?.isLatest && Array.isArray(baileysVer?.version)) {
      return { version: baileysVer.version, source: "baileys-latest" };
    }
    console.warn(
      "[Operator Worker] fetchLatestBaileysVersion unavailable:",
      baileysVer?.error?.message || baileysVer?.error || "isLatest=false"
    );
  } catch (err) {
    console.warn(
      "[Operator Worker] fetchLatestBaileysVersion error:",
      err?.message || err
    );
  }

  console.warn(
    "[Operator Worker] Live WA Web version lookups failed; falling back to Baileys bundled default."
  );
  return { version: null, source: "bundled-default" };
}

function clearAuthStateDirectory(authDir) {
  if (!fs.existsSync(authDir)) return;
  for (const entry of fs.readdirSync(authDir)) {
    fs.rmSync(path.join(authDir, entry), { recursive: true, force: true });
  }
}

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function scheduleSessionRestart(delayMs = 4000) {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
  }
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    void startWhatsAppOperatorSession();
  }, delayMs);
}

async function resolveChannelJidFromInvite() {
  if (resolvedChannelJid || !CHANNEL_URL || !sock) return;
  const match = CHANNEL_URL.match(/whatsapp\.com\/channel\/([A-Za-z0-9_-]+)/i);
  if (!match) return;
  try {
    const meta = await sock.newsletterMetadata("invite", match[1]);
    if (meta?.id) {
      resolvedChannelJid = meta.id;
      console.log(
        `[Operator Worker] Auto-resolved WHATSAPP_CHANNEL_JID=${resolvedChannelJid}`
      );
    }
  } catch (err) {
    console.warn(
      "[Operator Worker] Could not auto-resolve Channel JID:",
      err?.message || err
    );
  }
}

async function startWhatsAppOperatorSession() {
  const myGen = ++sessionGeneration;
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }

  if (sock) {
    try {
      sock.end?.(undefined);
    } catch {
      // Ignore cleanup errors on previous socket
    }
    sock = null;
  }

  whatsappConnected = false;
  sessionStatus = "starting";
  lastStatusDetail = "Loading WhatsApp session credentials...";

  try {
    fs.mkdirSync(AUTH_DIR, { recursive: true });
    const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
    const resolvedVersion = await resolveWhatsAppWebVersion();

    if (myGen !== sessionGeneration) return;

    activeWaWebVersion = resolvedVersion.version;
    const socketOptions = {
      auth: state,
      printQRInTerminal: false,
      browser: ["SoundStickersPublisher", "Chrome", "1.0.0"],
    };
    if (Array.isArray(resolvedVersion.version)) {
      socketOptions.version = resolvedVersion.version;
    }

    console.log(
      `[Operator Worker] Connecting with WA Web version ${formatVersion(activeWaWebVersion)} (source=${resolvedVersion.source})`
    );

    const activeSock = makeWASocket(socketOptions);
    sock = activeSock;

    activeSock.ev.on("creds.update", () => {
      if (myGen !== sessionGeneration) return;
      void saveCreds();
    });

    activeSock.ev.on("connection.update", (update) => {
      if (myGen !== sessionGeneration) return;
      const { connection, lastDisconnect, qr } = update;
      if (qr) {
        consecutive405Count = 0;
        latestQrString = qr;
        lastQrUpdatedAt = new Date().toISOString();
        sessionStatus = "qr_ready";
        lastStatusDetail = "Scan QR code with WhatsApp Linked Devices.";
        console.log(
          "\n[Operator Setup] Scan QR via /qr?secret=<CHANNEL_WORKER_SECRET> or below:"
        );
        qrcodeTerminal.generate(qr, { small: true });
      }
      if (connection === "open") {
        consecutive405Count = 0;
        latestQrString = null;
        lastQrUpdatedAt = null;
        whatsappConnected = true;
        sessionStatus = "connected";
        lastStatusDetail = "WhatsApp session connected.";
        console.log("[Operator Worker] WhatsApp session connected.");
        void resolveChannelJidFromInvite();
      } else if (connection === "close") {
        whatsappConnected = false;
        const code = lastDisconnect?.error?.output?.statusCode;
        const rawErrMsg =
          lastDisconnect?.error?.message ||
          lastDisconnect?.error?.output?.payload?.message ||
          "";
        const shouldClearAuth =
          code === DisconnectReason.loggedOut ||
          code === DisconnectReason.badSession ||
          code === DisconnectReason.multideviceMismatch;

        if (shouldClearAuth) {
          consecutive405Count = 0;
          latestQrString = null;
          clearAuthStateDirectory(AUTH_DIR);
          sessionStatus = "reconnecting";
          lastStatusDetail = `Session cleared after disconnect (code=${code}); generating fresh QR...`;
          console.warn(
            `[Operator Worker] Disconnected (code=${code}). Cleared stale auth state; regenerating fresh QR in 2s.`
          );
          scheduleSessionRestart(2000);
        } else if (code === 405) {
          lastKnownWaWebVersion = null;
          consecutive405Count += 1;
          // Exponential backoff (15s -> 30s -> 60s -> 120s -> 240s) prevents IP rate-limiting on rejected handshakes.
          const delayMs = Math.min(
            300000,
            15000 * Math.pow(2, Math.min(consecutive405Count - 1, 4))
          );
          const delaySec = Math.round(delayMs / 1000);
          sessionStatus = "reconnecting";
          lastStatusDetail = `Disconnected (code=405, waWeb=${formatVersion(activeWaWebVersion)}${rawErrMsg ? `: ${rawErrMsg}` : ""}); reconnecting in ${delaySec}s...`;
          console.warn(
            `[Operator Worker] Disconnected (code=405, waWeb=${formatVersion(activeWaWebVersion)}). Reconnecting in ${delaySec}s.`
          );
          scheduleSessionRestart(delayMs);
        } else {
          consecutive405Count = 0;
          const delayMs = code === DisconnectReason.restartRequired ? 1500 : 4000;
          const delaySec = Number((delayMs / 1000).toFixed(1));
          sessionStatus = "reconnecting";
          lastStatusDetail = `Disconnected (code=${code ?? "unknown"}${rawErrMsg ? `: ${rawErrMsg}` : ""}); reconnecting in ${delaySec}s...`;
          console.warn(
            `[Operator Worker] Disconnected (code=${code}). Reconnecting in ${delaySec}s.`
          );
          scheduleSessionRestart(delayMs);
        }
      }
    });
  } catch (err) {
    if (myGen !== sessionGeneration) return;
    whatsappConnected = false;
    latestQrString = null;
    sessionStatus = "error";
    lastStatusDetail = `Startup error: ${err?.message || String(err)}`;
    console.error("[Operator Worker] Session startup failed:", err);
    scheduleSessionRestart(5000);
  }
}

function resetWhatsAppOperatorSession() {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  consecutive405Count = 0;
  latestQrString = null;
  lastQrUpdatedAt = null;
  whatsappConnected = false;
  clearAuthStateDirectory(AUTH_DIR);
  sessionStatus = "starting";
  lastStatusDetail = "Cleared saved auth files; generating fresh QR...";
  console.log("[Operator Worker] Manual session reset requested; regenerating QR.");
  void startWhatsAppOperatorSession();
}

function timingSafeMatch(aStr, bStr) {
  const a = Buffer.from(aStr || "", "utf8");
  const b = Buffer.from(bStr || "", "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function verifyHmac(timestampSec, rawBody, signatureHex) {
  const ts = Number(timestampSec);
  if (!Number.isFinite(ts)) return false;
  if (Math.abs(Math.floor(Date.now() / 1000) - ts) > 300) return false;
  const expected = crypto
    .createHmac("sha256", WORKER_SECRET)
    .update(`${timestampSec}.${rawBody}`)
    .digest("hex");
  return timingSafeMatch(signatureHex, expected);
}

function readJsonBody(req, maxBytes = 3 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on("data", (c) => {
      total += c.length;
      if (total > maxBytes) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

async function publishStickerToChannel(payload) {
  if (!whatsappConnected || !sock) {
    throw new Error("Operator WhatsApp session is offline. Scan QR via /qr.");
  }
  if (!resolvedChannelJid) {
    throw new Error("WHATSAPP_CHANNEL_JID is not configured on the worker.");
  }

  const webpBuffer = Buffer.from(payload.webpBase64 || "", "base64");
  if (webpBuffer.length < 12) {
    throw new Error("Invalid WebP payload.");
  }

  const oggBuffer = payload.oggBase64
    ? Buffer.from(payload.oggBase64, "base64")
    : Buffer.alloc(0);

  let msgId;
  let serverId;
  let mode = "sticker-only";

  if (oggBuffer.length > 0) {
    const durationSeconds = Math.max(
      1,
      Math.min(20, Math.round(Number(payload.durationSec) || 3))
    );

    const [preparedSticker, preparedAudio] = await Promise.all([
      prepareWAMessageMedia(
        {
          sticker: webpBuffer,
          isAnimated: true,
          width: 512,
          height: 512,
        },
        {
          jid: resolvedChannelJid,
          upload: sock.waUploadToServer,
        }
      ),
      prepareWAMessageMedia(
        {
          audio: oggBuffer,
          mimetype: "audio/ogg; codecs=opus",
          ptt: false,
          seconds: durationSeconds,
        },
        {
          jid: resolvedChannelJid,
          upload: sock.waUploadToServer,
        }
      ),
    ]);

    const stickerMessage = preparedSticker?.stickerMessage;
    const audioMessage = preparedAudio?.audioMessage;
    if (!stickerMessage || !audioMessage) {
      throw new Error(
        "Failed to upload sticker or audio media to WhatsApp CDN."
      );
    }
    if (!stickerMessage.stickerSentTs) {
      stickerMessage.stickerSentTs = Date.now();
    }

    const plaintextBytes = encodeAudioStickerMessage({
      stickerMessage,
      audioMessage,
      emojis: payload.emojis,
    });

    msgId = generateMessageIDV2(sock.user?.id);
    const ackPromise = sock.waitForMessage(msgId, 8000).catch(() => null);
    await sock.sendNode({
      tag: "message",
      attrs: {
        to: resolvedChannelJid,
        id: msgId,
        type: "text",
      },
      content: [
        {
          tag: "plaintext",
          attrs: {},
          content: plaintextBytes,
        },
      ],
    });

    const ack = await ackPromise;
    console.log(
      "[Operator Worker] Sound sticker ack:",
      JSON.stringify(ack || null)
    );
    if (ack?.attrs?.error) {
      throw new Error(
        `WhatsApp rejected channel sound sticker (ack error ${ack.attrs.error}).`
      );
    }
    serverId = ack?.attrs?.server_id ? String(ack.attrs.server_id) : undefined;
    mode = "audio-sticker";
  } else {
    const sent = await sock.sendMessage(resolvedChannelJid, {
      sticker: webpBuffer,
      isAnimated: true,
    });
    msgId = sent?.key?.id || undefined;
  }

  const postUrl = buildChannelPostUrl(CHANNEL_URL, serverId);
  console.log(
    `[Operator Worker] Published mode=${mode} msgId=${msgId || "n/a"} serverId=${serverId || "n/a"} postUrl=${postUrl || CHANNEL_URL}`
  );

  return {
    ok: true,
    mode,
    messageId: msgId,
    serverId,
    postUrl,
    channelUrl: CHANNEL_URL,
  };
}

const publishQueue = createPublishQueue({
  publishFn: publishStickerToChannel,
  minIntervalMs: Number(process.env.PUBLISH_MIN_INTERVAL_MS || 15000),
  jitterMs: Number(process.env.PUBLISH_JITTER_MS || 5000),
  maxQueueDepth: Number(process.env.PUBLISH_MAX_QUEUE_DEPTH || 15),
  maxPerHour: Number(process.env.PUBLISH_MAX_PER_HOUR || 100),
  cooldownMs: Number(process.env.PUBLISH_COOLDOWN_MS || 180000),
});

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);

  if (req.method === "GET" && (reqUrl.pathname === "/" || reqUrl.pathname === "/health")) {
    res.setHeader("Content-Type", "application/json");
    res.writeHead(200);
    res.end(
      JSON.stringify({
        ok: true,
        whatsappConnected,
        sessionStatus,
        hasQr: Boolean(latestQrString),
        lastQrUpdatedAt,
        lastStatusDetail,
        waWebVersion: formatVersion(activeWaWebVersion),
        channelJidConfigured: Boolean(resolvedChannelJid),
        channelUrl: CHANNEL_URL || null,
        queue: publishQueue.getHealthStats(),
      })
    );
    return;
  }

  // Clean browser-scannable QR & reset page protected by CHANNEL_WORKER_SECRET
  if (
    (req.method === "GET" || req.method === "POST") &&
    (reqUrl.pathname === "/qr" || reqUrl.pathname === "/qr/reset")
  ) {
    const provided = reqUrl.searchParams.get("secret") || "";
    if (!timingSafeMatch(provided, WORKER_SECRET)) {
      res.setHeader("Content-Type", "text/plain");
      res.writeHead(401);
      res.end("Unauthorized: pass ?secret=<CHANNEL_WORKER_SECRET>");
      return;
    }

    const wantsReset =
      reqUrl.pathname === "/qr/reset" || reqUrl.searchParams.get("reset") === "1";

    if (wantsReset) {
      resetWhatsAppOperatorSession();
      if (req.method === "POST") {
        res.setHeader("Content-Type", "application/json");
        res.writeHead(200);
        res.end(
          JSON.stringify({
            ok: true,
            sessionStatus,
            lastStatusDetail,
          })
        );
        return;
      }
      res.writeHead(302, {
        Location: `/qr?secret=${encodeURIComponent(provided)}`,
      });
      res.end();
      return;
    }

    const resetButtonHtml = `
      <form method="GET" action="/qr" style="margin-top:20px">
        <input type="hidden" name="secret" value="${escapeHtml(provided)}" />
        <input type="hidden" name="reset" value="1" />
        <button type="submit" style="padding:10px 18px;border:2px solid #17172D;border-radius:10px;background:#FFD13B;color:#17172D;font-weight:700;cursor:pointer">
          Reset Auth &amp; Generate Fresh QR
        </button>
      </form>
    `;

    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.writeHead(200);
    if (whatsappConnected) {
      res.end(
        `<html><body style="font-family:sans-serif;text-align:center;padding:40px;background:#FFF9EC;color:#17172D"><h2>WhatsApp Connected!</h2><p>Channel JID: <code>${escapeHtml(resolvedChannelJid || "pending")}</code></p><p>${escapeHtml(lastStatusDetail)}</p>${resetButtonHtml}</body></html>`
      );
      return;
    }
    if (!latestQrString) {
      res.end(
        `<html><head><meta http-equiv="refresh" content="3"></head><body style="font-family:sans-serif;text-align:center;padding:40px;background:#FFF9EC;color:#17172D"><h2>Waiting for QR code...</h2><p>Status: <strong>${escapeHtml(sessionStatus)}</strong> — ${escapeHtml(lastStatusDetail)}</p><p>Refreshing automatically every 3 seconds.</p>${resetButtonHtml}</body></html>`
      );
      return;
    }
    const svg = await QRCode.toString(latestQrString, {
      type: "svg",
      width: 320,
      margin: 2,
    });
    res.end(
      `<html><head><meta http-equiv="refresh" content="15"></head><body style="font-family:sans-serif;text-align:center;padding:32px;background:#FFF9EC;color:#17172D"><h2>Scan with WhatsApp → Linked Devices</h2><div style="display:inline-block;background:#fff;padding:16px;border:3px solid #17172D;border-radius:16px">${svg}</div><p>Updated: ${escapeHtml(lastQrUpdatedAt || "just now")} • Refreshes every 15s until connected.</p>${resetButtonHtml}</body></html>`
    );
    return;
  }

  res.setHeader("Content-Type", "application/json");

  if (req.method === "GET" && reqUrl.pathname === "/job") {
    const jobId = String(reqUrl.searchParams.get("id") || "");
    const ts = String(req.headers["x-wss-timestamp"] || "");
    const sig = String(req.headers["x-wss-signature"] || "");
    if (!jobId || !verifyHmac(ts, jobId, sig)) {
      res.writeHead(401);
      res.end(JSON.stringify({ error: "Invalid HMAC signature." }));
      return;
    }

    const job = publishQueue.getJob(jobId);
    if (!job) {
      res.writeHead(404);
      res.end(JSON.stringify({ error: "Publish job not found." }));
      return;
    }

    res.writeHead(200);
    res.end(
      JSON.stringify({
        ok: job.state !== "failed",
        channelUrl: CHANNEL_URL,
        ...job,
      })
    );
    return;
  }

  if (req.method === "POST" && reqUrl.pathname === "/publish") {
    try {
      const rawBody = await readJsonBody(req);
      const ts = String(req.headers["x-wss-timestamp"] || "");
      const sig = String(req.headers["x-wss-signature"] || "");
      if (!verifyHmac(ts, rawBody, sig)) {
        res.writeHead(401);
        res.end(JSON.stringify({ error: "Invalid HMAC signature." }));
        return;
      }

      if (!whatsappConnected || !sock) {
        res.writeHead(503);
        res.end(
          JSON.stringify({
            error: "Operator WhatsApp session is offline. Scan QR via /qr.",
          })
        );
        return;
      }

      if (!resolvedChannelJid) {
        res.writeHead(503);
        res.end(
          JSON.stringify({
            error: "WHATSAPP_CHANNEL_JID is not configured on the worker.",
          })
        );
        return;
      }

      const payload = JSON.parse(rawBody);
      const webpBuffer = Buffer.from(payload.webpBase64 || "", "base64");
      if (webpBuffer.length < 12) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: "Invalid WebP payload." }));
        return;
      }

      const outcome = await publishQueue.submit(payload);

      if (outcome.status === "cooldown") {
        res.writeHead(503);
        res.end(
          JSON.stringify({
            error: `Channel publisher is resting for ${outcome.retryAfterSec}s to protect the WhatsApp Channel. Please retry shortly.`,
            code: "cooldown",
            retryAfterSec: outcome.retryAfterSec,
          })
        );
        return;
      }

      if (outcome.status === "no_room") {
        res.writeHead(429);
        res.end(
          JSON.stringify({
            error:
              "Channel publish queue is full right now to protect our WhatsApp account. Please try again in a minute.",
            code: "no_room",
          })
        );
        return;
      }

      if (outcome.status === "hourly_limit") {
        res.writeHead(429);
        res.end(
          JSON.stringify({
            error:
              "Hourly WhatsApp Channel publish safety limit reached. Please try again later.",
            code: "hourly_limit",
          })
        );
        return;
      }

      if (outcome.job?.state === "failed") {
        res.writeHead(500);
        res.end(
          JSON.stringify({
            error: outcome.job.error || "Worker publish failed.",
          })
        );
        return;
      }

      if (outcome.status === "queued") {
        res.writeHead(202);
        res.end(
          JSON.stringify({
            ok: true,
            channelUrl: CHANNEL_URL,
            ...outcome.job,
          })
        );
        return;
      }

      res.writeHead(201);
      res.end(
        JSON.stringify({
          ok: true,
          channelUrl: CHANNEL_URL,
          alreadyPublished: outcome.status === "duplicate",
          ...outcome.job,
        })
      );
    } catch (err) {
      res.writeHead(500);
      res.end(
        JSON.stringify({
          error: err instanceof Error ? err.message : "Worker publish failed.",
        })
      );
    }
    return;
  }

  res.writeHead(404);
  res.end(JSON.stringify({ error: "Not found" }));
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`[Operator Worker] Listening on 0.0.0.0:${PORT}`);
  void startWhatsAppOperatorSession();
});
