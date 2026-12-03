import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  checkRateLimit,
  isRedisConfigured,
  redisCommand,
} from "@/lib/storage/redis";
import { verifyTurnstileToken } from "@/lib/moderation/validate";
import { SITE_CONFIG } from "@/lib/seo/site-config";

const ALLOWED_TOPICS = new Set([
  "general",
  "bug",
  "privacy",
  "copyright",
  "channel",
]);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface ContactSubmission {
  referenceId: string;
  topic: string;
  name: string;
  email: string;
  subject: string;
  referenceUrl: string;
  message: string;
  submittedAt: string;
}

async function sendOptionalEmailRelay(
  entry: ContactSubmission
): Promise<boolean> {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const forwardTo = process.env.CONTACT_FORWARD_TO?.trim();
  const fromEmail =
    process.env.CONTACT_FROM_EMAIL?.trim() ||
    "onboarding@resend.dev";

  if (resendKey && forwardTo) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [forwardTo],
          reply_to: entry.email,
          subject: `[${entry.topic.toUpperCase()}] ${entry.subject} (${entry.referenceId})`,
          text: [
            `Reference: ${entry.referenceId}`,
            `Topic: ${entry.topic}`,
            `From: ${entry.name} <${entry.email}>`,
            entry.referenceUrl ? `Reference URL/ID: ${entry.referenceUrl}` : "",
            `Submitted: ${entry.submittedAt}`,
            "",
            entry.message,
          ]
            .filter(Boolean)
            .join("\n"),
        }),
      });
      if (res.ok) return true;
    } catch {
      // Fall through cleanly if Resend fails and Redis already saved it
    }
  }

  const webhookUrl = process.env.CONTACT_WEBHOOK_URL?.trim();
  if (webhookUrl) {
    try {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry),
      });
      if (res.ok) return true;
    } catch {
      // Ignore webhook delivery failure if persisted in Redis
    }
  }

  return false;
}

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown-ip";

    const rate = await checkRateLimit(`wss:rl:contact:${ip}`, 5, 3600);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error:
            `Too many contact requests from this IP. Please wait an hour or email ${SITE_CONFIG.email} directly.`,
        },
        { status: 429 }
      );
    }

    const body = (await req.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;
    if (!body) {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    // Silent honeypot check for automated bots
    const honeypot = String(body.website || "").trim();
    if (honeypot.length > 0) {
      return NextResponse.json(
        { error: "Unable to process submission." },
        { status: 400 }
      );
    }

    if (
      process.env.TURNSTILE_SECRET_KEY &&
      process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
    ) {
      const token =
        typeof body.turnstileToken === "string" ? body.turnstileToken : null;
      const verified = await verifyTurnstileToken(token, ip);
      if (!verified) {
        return NextResponse.json(
          { error: "Security verification failed. Please retry." },
          { status: 403 }
        );
      }
    }

    const topic = String(body.topic || "general").trim().toLowerCase();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const subject = String(body.subject || "").trim();
    const referenceUrl = String(body.referenceUrl || "").trim().slice(0, 300);
    const message = String(body.message || "").trim();
    const consent = body.consent === true;

    if (!ALLOWED_TOPICS.has(topic)) {
      return NextResponse.json(
        { error: "Please select a valid inquiry category." },
        { status: 400 }
      );
    }
    if (name.length < 2 || name.length > 80) {
      return NextResponse.json(
        { error: "Name must be between 2 and 80 characters." },
        { status: 400 }
      );
    }
    if (!EMAIL_REGEX.test(email) || email.length > 160) {
      return NextResponse.json(
        { error: "Please provide a valid email address for our reply." },
        { status: 400 }
      );
    }
    if (subject.length < 3 || subject.length > 120) {
      return NextResponse.json(
        { error: "Subject must be between 3 and 120 characters." },
        { status: 400 }
      );
    }
    if (message.length < 20 || message.length > 3000) {
      return NextResponse.json(
        { error: "Message must be between 20 and 3,000 characters." },
        { status: 400 }
      );
    }
    if (!consent) {
      return NextResponse.json(
        {
          error:
            "Please confirm consent so we can process and reply to your inquiry.",
        },
        { status: 400 }
      );
    }

    const referenceId = `MSG-${new Date()
      .toISOString()
      .slice(0, 10)
      .replace(/-/g, "")}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

    const entry: ContactSubmission = {
      referenceId,
      topic,
      name,
      email,
      subject,
      referenceUrl,
      message,
      submittedAt: new Date().toISOString(),
    };

    let savedToRedis = false;
    if (isRedisConfigured()) {
      await redisCommand([
        "SET",
        `wss:contact:msg:${referenceId}`,
        JSON.stringify(entry),
        "EX",
        60 * 60 * 24 * 90,
      ]);
      await redisCommand(["LPUSH", "wss:contact:inbox", referenceId]);
      await redisCommand(["LTRIM", "wss:contact:inbox", 0, 499]);
      savedToRedis = true;
    }

    const relayed = await sendOptionalEmailRelay(entry);

    if (!savedToRedis && !relayed) {
      return NextResponse.json(
        {
          error:
            `Online form inbox is temporarily unavailable. Please email ${SITE_CONFIG.email} directly.`,
        },
        { status: 503 }
      );
    }

    return NextResponse.json({
      ok: true,
      referenceId,
      submittedAt: entry.submittedAt,
    });
  } catch {
    return NextResponse.json(
      {
        error:
          `Failed to submit message. Please try again or email ${SITE_CONFIG.email}.`,
      },
      { status: 500 }
    );
  }
}
