import { NextResponse } from "next/server";
import { getChannelPublisherConfig } from "@/lib/whatsapp/channel-publisher";

export const dynamic = "force-dynamic";

export async function GET() {
  const cfg = getChannelPublisherConfig();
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
      channelUrl?: string;
    };

    return NextResponse.json({
      configured: true,
      workerOnline: Boolean(data.whatsappConnected),
      channelUrl: data.channelUrl || cfg.channelUrl || null,
      channelName: cfg.channelName,
      message: data.whatsappConnected
        ? "Operator WhatsApp Channel publisher is online."
        : "Worker reachable, but operator WhatsApp session is not connected yet.",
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
