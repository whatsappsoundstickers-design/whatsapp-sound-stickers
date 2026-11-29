import http from "node:http";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import makeWASocket, {
  DisconnectReason,
  fetchLatestBaileysVersion,
  generateMessageIDV2,
  prepareWAMessageMedia,
  useMultiFileAuthState,
} from "@whiskeysockets/baileys";
import qrcodeTerminal from "qrcode-terminal";
import QRCode from "qrcode";
import {
  encodeAudioStickerMessage,
  inspectProtobufWire,
} from "./audio-sticker.mjs";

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
      latestQrString = qr;
      console.log(
        "\n[Operator Setup] Scan QR via /qr?secret=<CHANNEL_WORKER_SECRET> or below:"
      );
      qrcodeTerminal.generate(qr, { small: true });
    }
    if (connection === "open") {
      latestQrString = null;
      whatsappConnected = true;
      console.log("[Operator Worker] WhatsApp session connected.");
      void resolveChannelJidFromInvite();
    } else if (connection === "close") {
      whatsappConnected = false;
      const code = lastDisconnect?.error?.output?.statusCode;
      const shouldReconnect = code !== DisconnectReason.loggedOut;
      console.warn(
        `[Operator Worker] Disconnected (code=${code}). Reconnect=${shouldReconnect}`
      );
      if (shouldReconnect) {
        setTimeout(() => void startWhatsAppOperatorSession(), 4000);
      }
    }
  });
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

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);

  if (req.method === "GET" && (reqUrl.pathname === "/" || reqUrl.pathname === "/health")) {
    res.setHeader("Content-Type", "application/json");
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

  // Clean browser-scannable QR page protected by CHANNEL_WORKER_SECRET
  if (req.method === "GET" && reqUrl.pathname === "/qr") {
    const provided = reqUrl.searchParams.get("secret") || "";
    if (!timingSafeMatch(provided, WORKER_SECRET)) {
      res.setHeader("Content-Type", "text/plain");
      res.writeHead(401);
      res.end("Unauthorized: pass ?secret=<CHANNEL_WORKER_SECRET>");
      return;
    }

    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.writeHead(200);
    if (whatsappConnected) {
      res.end(
        `<html><body style="font-family:sans-serif;text-align:center;padding:40px;background:#FFF9EC;color:#17172D"><h2>WhatsApp Connected!</h2><p>Channel JID: <code>${resolvedChannelJid || "pending"}</code></p></body></html>`
      );
      return;
    }
    if (!latestQrString) {
      res.end(
        `<html><head><meta http-equiv="refresh" content="3"></head><body style="font-family:sans-serif;text-align:center;padding:40px;background:#FFF9EC;color:#17172D"><h2>Waiting for QR code...</h2><p>Refreshing automatically every 3 seconds.</p></body></html>`
      );
      return;
    }
    const svg = await QRCode.toString(latestQrString, {
      type: "svg",
      width: 320,
      margin: 2,
    });
    res.end(
      `<html><head><meta http-equiv="refresh" content="15"></head><body style="font-family:sans-serif;text-align:center;padding:32px;background:#FFF9EC;color:#17172D"><h2>Scan with WhatsApp → Linked Devices</h2><div style="display:inline-block;background:#fff;padding:16px;border:3px solid #17172D;border-radius:16px">${svg}</div><p>Refreshes every 15s until connected.</p></body></html>`
    );
    return;
  }

  res.setHeader("Content-Type", "application/json");

  if (req.method === "GET" && reqUrl.pathname === "/inspect-channel") {
    const provided = reqUrl.searchParams.get("secret") || "";
    if (!timingSafeMatch(provided, WORKER_SECRET)) {
      res.writeHead(401);
      res.end(JSON.stringify({ error: "Unauthorized" }));
      return;
    }
    if (!whatsappConnected || !sock) {
      res.writeHead(503);
      res.end(JSON.stringify({ error: "WhatsApp not connected" }));
      return;
    }
    try {
      const invite = reqUrl.searchParams.get("invite") || "";
      const count = Math.min(20, Math.max(1, Number(reqUrl.searchParams.get("count") || 5)));
      let targetJid = resolvedChannelJid;
      let meta = null;
      if (invite) {
        meta = await sock.newsletterMetadata("invite", invite);
        if (meta?.id) targetJid = meta.id;
      }
      if (!targetJid) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: "No channel JID resolved" }));
        return;
      }
      const resNode = await sock.newsletterFetchMessages(targetJid, count);
      const updatesNode = Array.isArray(resNode?.content)
        ? resNode.content.find((c) => c.tag === "message_updates") || resNode.content[0]
        : null;
      const msgNodes = Array.isArray(updatesNode?.content) ? updatesNode.content : [];
      const messages = msgNodes.map((n) => {
        const children = Array.isArray(n.content) ? n.content : [];
        const pt = children.find((c) => c.tag === "plaintext");
        const wire = pt?.content ? inspectProtobufWire(pt.content) : null;
        return {
          tag: n.tag,
          attrs: n.attrs,
          childTags: children.map((c) => ({ tag: c.tag, attrs: c.attrs })),
          wire,
        };
      });
      res.writeHead(200);
      res.end(JSON.stringify({ ok: true, targetJid, meta, messages }, null, 2));
    } catch (err) {
      res.writeHead(500);
      res.end(JSON.stringify({ error: err instanceof Error ? err.message : String(err) }));
    }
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
        const ackPromise = sock.waitForMessage(msgId, 6000).catch(() => null);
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
        serverId = ack?.attrs?.server_id || undefined;
        mode = "audio-sticker";
        console.log(
          `[Operator Worker] Published sound sticker msgId=${msgId} serverId=${serverId || "n/a"} duration=${durationSeconds}s bytes=${plaintextBytes.length}`
        );
      } else {
        const sent = await sock.sendMessage(resolvedChannelJid, {
          sticker: webpBuffer,
          isAnimated: true,
        });
        msgId = sent?.key?.id || undefined;
      }

      res.writeHead(201);
      res.end(
        JSON.stringify({
          ok: true,
          mode,
          messageId: msgId,
          serverId,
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

server.listen(PORT, "0.0.0.0", () => {
  console.log(`[Operator Worker] Listening on 0.0.0.0:${PORT}`);
  void startWhatsAppOperatorSession();
});
