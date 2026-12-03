import type { AudioInput, MediaKind, VisualInput } from "@/types/sticker";
import { decodeAudioBlob, extractVideoAudioInput } from "@/lib/audio/effects";

export const ACCEPTED_STUDIO_MEDIA =
  "image/png,image/jpeg,image/webp,image/gif,video/mp4,video/quicktime,video/webm,audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/mp4,audio/x-m4a,audio/aac,audio/webm";

export const ACCEPTED_VISUAL_MEDIA =
  "image/png,image/jpeg,image/webp,image/gif,video/mp4,video/quicktime,video/webm";

export function isPureAudioFile(file: File): boolean {
  const lower = file.name.toLowerCase();
  const mime = file.type.toLowerCase();
  if (
    mime.startsWith("audio/") ||
    lower.endsWith(".mp3") ||
    lower.endsWith(".wav") ||
    lower.endsWith(".m4a") ||
    lower.endsWith(".aac") ||
    lower.endsWith(".ogg")
  ) {
    return true;
  }
  return false;
}

export function filenameToStickerName(filename: string): string {
  const stem = filename.replace(/\.[^/.]+$/, "").trim();
  if (!stem) return "My Sound Stickers";
  return stem.slice(0, 60);
}

export async function inspectVisualMediaFile(file: File): Promise<VisualInput> {
  const lower = file.name.toLowerCase();
  const mime = file.type.toLowerCase();

  let kind: MediaKind | null = null;
  if (mime === "image/gif" || lower.endsWith(".gif")) {
    kind = "gif";
  } else if (mime === "image/webp" || lower.endsWith(".webp")) {
    const header = new Uint8Array(await file.slice(0, 64).arrayBuffer());
    const text = new TextDecoder("ascii", { fatal: false }).decode(header);
    kind = text.includes("ANIM") ? "webp-animated" : "image";
  } else if (
    mime === "image/png" ||
    mime === "image/jpeg" ||
    lower.endsWith(".png") ||
    lower.endsWith(".jpg") ||
    lower.endsWith(".jpeg")
  ) {
    kind = "image";
  } else if (
    mime === "video/mp4" ||
    mime === "video/quicktime" ||
    mime === "video/webm" ||
    lower.endsWith(".mp4") ||
    lower.endsWith(".mov") ||
    lower.endsWith(".webm")
  ) {
    kind = "video";
  }

  if (!kind) {
    throw new Error(
      "Unsupported file format. Choose PNG, JPG, WebP, GIF, MP4, MOV, WebM, or an audio track."
    );
  }

  if (file.size > 60 * 1024 * 1024) {
    throw new Error("File is larger than 60 MB. Please choose a smaller clip.");
  }

  const objectUrl = URL.createObjectURL(file);

  if (kind === "video") {
    const video = document.createElement("video");
    video.preload = "metadata";
    video.muted = true;
    video.playsInline = true;
    await new Promise<void>((resolve, reject) => {
      video.onloadedmetadata = () => resolve();
      video.onerror = () =>
        reject(
          new Error(
            "This browser cannot decode that video codec (try H.264 MP4 or WebM)."
          )
        );
      video.src = objectUrl;
    });

    return {
      id: `vis-${Date.now()}`,
      name: file.name,
      mimeType: file.type || "video/mp4",
      sizeBytes: file.size,
      kind,
      file,
      objectUrl,
      width: video.videoWidth || 512,
      height: video.videoHeight || 512,
      durationSec: Number.isFinite(video.duration)
        ? Number(video.duration.toFixed(2))
        : 5,
      isAnimated: true,
    };
  }

  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () =>
      reject(new Error("Could not decode this image file in the browser."));
    img.src = objectUrl;
  });

  return {
    id: `vis-${Date.now()}`,
    name: file.name,
    mimeType: file.type || "image/png",
    sizeBytes: file.size,
    kind,
    file,
    objectUrl,
    width: img.naturalWidth || 512,
    height: img.naturalHeight || 512,
    isAnimated: kind === "gif" || kind === "webp-animated",
  };
}

export async function inspectStudioDroppedFile(file: File): Promise<{
  type: "visual" | "audio";
  visual?: VisualInput;
  extractedVideoAudio?: AudioInput | null;
  audio?: AudioInput;
}> {
  if (isPureAudioFile(file)) {
    if (file.size > 25 * 1024 * 1024) {
      throw new Error("Audio file exceeds the 25 MB limit.");
    }
    const { durationSec, peaks } = await decodeAudioBlob(file);
    return {
      type: "audio",
      audio: {
        id: `upl-${Date.now()}`,
        name: file.name,
        source: "upload",
        mimeType: file.type || "audio/mpeg",
        file,
        objectUrl: URL.createObjectURL(file),
        durationSec,
        peaks,
      },
    };
  }

  const visual = await inspectVisualMediaFile(file);
  const extractedVideoAudio =
    visual.kind === "video" ? await extractVideoAudioInput(file) : null;
  return {
    type: "visual",
    visual,
    extractedVideoAudio,
  };
}
