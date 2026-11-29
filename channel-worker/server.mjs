import http from "node:http";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import makeWASocket, {
  DisconnectReason,
  fetchLatestBaileysVersion,
  useMultiFileAuthState,
} from "@whiskeysockets/baileys";
import qrcode from "qrcode-terminal";

/**
 * ISOLATED PERSISTENT OPERATOR WORKER — WhatsApp Channel Sticker Publisher
 *
 * IMPORTANT RISK & ARCHITECTURE NOTES:
 * 1. Runs ONLY on a persistent VPS / container (Railway, Fly.io, Render, etc.).
 * 2. Authenticates ONE operator-owned WhatsApp account via QR in the server logs
 *    (end-users NEVER connect or authenticate their WhatsApp accounts).
 * 3. Unofficial WhatsApp Web protocol automation violates WhatsApp Terms of Service
 *    and carries account/Channel ban risk if spam or abusive content is posted.
 * 4. Sound playback inside WhatsApp Channels depends on WhatsApp's server/client
 *    support for newsletter sticker/audio attachments and is not guaranteed across
 *    all client versions.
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

async function resolveChannelJidFromInvite() {
  if (resolvedChannelJid || !CHANNEL_URL || !sock) return;
  const match = CHANNEL_URL.match(/whatsapp\.com\/channel\/([A-Za-z0-9_-]+)/i);
  if (!match) return;
  try {
    const meta = await sock.newsletterMetadata("invite", match[1]);
    if (meta?.id) {
      resolvedChannelJid = meta.id;
      console.log(`[Operator Worker] Auto-resolved WHATSAPP_CHANNEL_JID=${resolvedChannelJid}`);
    }
  } catch (err) {
    console.warn("[Operator Worker] Could not auto-resolve Channel JID:", err?.message || err);
  }
}

async function startWhatsAppOperatorSession() {
  fs.mkdirSync(AUTH_DIR, { recursive: true });
  const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
  const { version } = await fetchLatestBaileysVersion();

  sock = makeWASocket({
    version,
    auth: state,
    printQRInTerminal: false,
    browser: ["SoundStickersPublisher", "Chrome", "1.0.0"],
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", (update) => {
    const { connection, lastDisconnect, qr } = update;
    if (qr) {
      console.log("\n[Operator Setup] Scan this QR code with your dedicated publisher WhatsApp account:");
      qrcode.generate(qr, { small: true });
    }
    if (connection === "open") {
      whatsappConnected = true;
      console.log("[Operator Worker] WhatsApp session connected.");
      void resolveChannelJidFromInvite();
    } else if (connection === "close") {
      whatsappConnected = false;
      const code = lastDisconnect?.error?.output?.statusCode;
      const shouldReconnect = code !== DisconnectReason.loggedOut;
      console.warn(`[Operator Worker] Disconnected (code=${code}). Reconnect=${shouldReconnect}`);
      if (shouldReconnect) {
        setTimeout(() => void startWhatsAppOperatorSession(), 4000);
      }
    }
  });
}

function verifyHmac(timestampSec, rawBody, signatureHex) {
  const ts = Number(timestampSec);
  if (!Number.isFinite(ts)) return false;
  if (Math.abs(Math.floor(Date.now() / 1000) - ts) > 300) return false;
  const expected = crypto
    .createHmac("sha256", WORKER_SECRET)
    .update(`${timestampSec}.${rawBody}`)
    .digest("hex");
  const a = Buffer.from(signatureHex || "", "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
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

const server = http.createServer(async (req, res) => {
  res.setHeader("Content-Type", "application/json");

  if (req.method === "GET" && req.url === "/health") {
    res.writeHead(200);
    res.end(
      JSON.stringify({
        ok: true,
        whatsappConnected,
        channelJidConfigured: Boolean(resolvedChannelJid),
        channelUrl: CHANNEL_URL || null,
      })
    );
    return;
  }

  if (req.method === "POST" && req.url === "/publish") {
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
            error: "Operator WhatsApp session is offline. Scan QR in worker logs.",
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

      // Send animated WebP sticker (with optional EXIF 0x5741 metadata already embedded)
      // to the operator's WhatsApp Channel (@newsletter JID).
      const sent = await sock.sendMessage(resolvedChannelJid, {
        sticker: webpBuffer,
        isAnimated: true,
      });

      const msgId = sent?.key?.id || undefined;
      res.writeHead(201);
      res.end(
        JSON.stringify({
          ok: true,
          messageId: msgId,
          channelUrl: CHANNEL_URL,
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

server.listen(PORT, () => {
  console.log(`[Operator Worker] Listening on port ${PORT}`);
  void startWhatsAppOperatorSession();
});
