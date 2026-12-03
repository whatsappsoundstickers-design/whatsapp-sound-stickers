import type { FFmpeg } from "@ffmpeg/ffmpeg";
import {
  AudioInput,
  BackgroundStyle,
  CropMode,
  ExportBundle,
  MotionPreset,
  SquareCropBox,
  StickerProjectSettings,
  VisualInput,
} from "@/types/sticker";
import { computeMotionTransform } from "@/lib/canvas/motion";
import { computeSquareCropRect } from "@/lib/canvas/crop";
import {
  buildFfmpegAudioFilter,
  renderProcessedAudioWav,
} from "@/lib/audio/effects";
import {
  computeBase64Sha256,
  injectWhatsAppWebpExif,
  verifyWhatsAppWebpExif,
} from "@/lib/experimental/webp-exif";
import {
  WEBP_ADAPTIVE_TIERS,
  WEBP_MAX_TARGET_BYTES,
  computeHybridSeek,
} from "./sync-math";
import { inferAudioFileExtension } from "@/lib/audio/audio-utils";

let ffmpegInstance: FFmpeg | null = null;
let loadPromise: Promise<FFmpeg> | null = null;
let activeSourceLabel = "";

export interface FfmpegLoadStatus {
  phase: "idle" | "loading" | "ready" | "error";
  source?: string;
  progress?: number;
  error?: string;
}

function getCdnBases(): Array<{ label: string; baseUrl: string }> {
  const custom = process.env.NEXT_PUBLIC_FFMPEG_CDN_URL?.replace(/\/+$/, "");
  const list: Array<{ label: string; baseUrl: string }> = [];
  if (custom) {
    list.push({ label: "Custom CDN", baseUrl: custom });
  }
  list.push(
    {
      label: "Local /ffmpeg",
      baseUrl: "/ffmpeg",
    },
    {
      label: "jsDelivr fallback CDN",
      baseUrl: "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm",
    },
    {
      label: "unpkg fallback CDN",
      baseUrl: "https://unpkg.com/@ffmpeg/core@0.12.10/dist/esm",
    }
  );
  return list;
}

async function fetchAssetWithTimeout(
  url: string,
  mimeType: string,
  timeoutMs: number
): Promise<string> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} fetching ${url}`);
    }
    const buf = await res.arrayBuffer();
    const blob = new Blob([buf], { type: mimeType });
    return URL.createObjectURL(blob);
  } finally {
    window.clearTimeout(timer);
  }
}

export async function getLoadedFfmpeg(
  onProgress?: (pct: number, statusText: string) => void
): Promise<{ ffmpeg: FFmpeg; source: string }> {
  if (ffmpegInstance && ffmpegInstance.loaded) {
    return { ffmpeg: ffmpegInstance, source: activeSourceLabel };
  }

  if (loadPromise) {
    const inst = await loadPromise;
    return { ffmpeg: inst, source: activeSourceLabel };
  }

  loadPromise = (async () => {
    const [{ FFmpeg }, { toBlobURL }] = await Promise.all([
      (
        new Function("u", "return import(u)") as (
          u: string
        ) => Promise<{ FFmpeg: typeof import("@ffmpeg/ffmpeg").FFmpeg }>
      )("/ffmpeg/index.js"),
      import("@ffmpeg/util"),
    ]);

    const bases = getCdnBases();
    let lastErr: unknown = null;

    for (let i = 0; i < bases.length; i++) {
      const candidate = bases[i];
      const ffmpeg = new FFmpeg();
      const isLocal = candidate.baseUrl.startsWith("/");
      const timeoutMs = isLocal ? 30000 : 10000;
      let coreURL = "";
      let wasmURL = "";

      try {
        onProgress?.(10 + i * 10, `Loading FFmpeg core (${candidate.label})...`);
        coreURL = isLocal
          ? await toBlobURL(
              `${candidate.baseUrl}/ffmpeg-core.js`,
              "text/javascript"
            )
          : await fetchAssetWithTimeout(
              `${candidate.baseUrl}/ffmpeg-core.js`,
              "text/javascript",
              timeoutMs
            );

        onProgress?.(45, `Downloading WebAssembly (${candidate.label})...`);
        wasmURL = isLocal
          ? await toBlobURL(
              `${candidate.baseUrl}/ffmpeg-core.wasm`,
              "application/wasm"
            )
          : await fetchAssetWithTimeout(
              `${candidate.baseUrl}/ffmpeg-core.wasm`,
              "application/wasm",
              timeoutMs
            );

        const workerUrl = `${window.location.origin}/ffmpeg/worker.js`;
        await ffmpeg.load({
          classWorkerURL: workerUrl,
          coreURL,
          wasmURL,
        });

        ffmpegInstance = ffmpeg;
        activeSourceLabel = candidate.label;
        onProgress?.(100, `FFmpeg ready (${candidate.label})`);
        return ffmpeg;
      } catch (err) {
        lastErr = err;
        try {
          ffmpeg.terminate();
        } catch {
          // Ignore terminate error
        }
        if (coreURL) URL.revokeObjectURL(coreURL);
        if (wasmURL) URL.revokeObjectURL(wasmURL);
      }
    }

    loadPromise = null;
    throw new Error(
      `Failed to load FFmpeg WebAssembly from all sources: ${
        lastErr instanceof Error ? lastErr.message : String(lastErr)
      }`
    );
  })();

  const inst = await loadPromise;
  return { ffmpeg: inst, source: activeSourceLabel };
}

function getBackgroundCss(bg: BackgroundStyle): {
  mp4Css: string;
  webpCss: string | null;
  mp4Hex: string;
  webpHex: string;
} {
  switch (bg) {
    case "cream":
      return {
        mp4Css: "#FFF9EC",
        webpCss: "#FFF9EC",
        mp4Hex: "0xFFF9EC",
        webpHex: "0xFFF9ECFF",
      };
    case "dark":
      return {
        mp4Css: "#17172D",
        webpCss: "#17172D",
        mp4Hex: "0x17172D",
        webpHex: "0x17172DFF",
      };
    case "yellow":
      return {
        mp4Css: "#FFD43B",
        webpCss: "#FFD43B",
        mp4Hex: "0xFFD43B",
        webpHex: "0xFFD43BFF",
      };
    case "pink":
      return {
        mp4Css: "#F45C9A",
        webpCss: "#F45C9A",
        mp4Hex: "0xF45C9A",
        webpHex: "0xF45C9AFF",
      };
    case "blue":
      return {
        mp4Css: "#3155E8",
        webpCss: "#3155E8",
        mp4Hex: "0x3155E8",
        webpHex: "0x3155E8FF",
      };
    case "transparent":
    default:
      return {
        mp4Css: "#17172D",
        webpCss: null,
        mp4Hex: "0x17172D",
        webpHex: "0x00000000",
      };
  }
}

function drawCaptionOnCanvas(
  ctx: CanvasRenderingContext2D,
  caption: string,
  position: "top" | "bottom"
) {
  const clean = caption.trim();
  if (!clean) return;
  ctx.font = "900 42px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const y = position === "top" ? 56 : 454;
  ctx.lineJoin = "round";
  ctx.lineWidth = 10;
  ctx.strokeStyle = "#17172D";
  ctx.strokeText(clean.slice(0, 28), 256, y, 464);
  ctx.fillStyle = "#FFD43B";
  ctx.fillText(clean.slice(0, 28), 256, y, 464);
}

async function renderCaptionOverlayPng(
  caption: string,
  position: "top" | "bottom"
): Promise<Uint8Array | null> {
  if (!caption.trim()) return null;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.clearRect(0, 0, 512, 512);
  drawCaptionOnCanvas(ctx, caption, position);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Caption PNG failed"))),
      "image/png"
    );
  });
  return new Uint8Array(await blob.arrayBuffer());
}

async function renderSquareCanvasFrame(params: {
  visual: VisualInput;
  cropMode: CropMode;
  cropBox?: SquareCropBox;
  bgCss: string | null;
  caption: string;
  captionPosition: "top" | "bottom";
  outputMime: "image/png" | "image/jpeg";
  seekSec?: number;
  motionPreset?: MotionPreset;
  cycleT?: number;
}): Promise<Uint8Array> {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable.");

  if (params.bgCss) {
    ctx.fillStyle = params.bgCss;
    ctx.fillRect(0, 0, 512, 512);
  } else {
    ctx.clearRect(0, 0, 512, 512);
  }

  let srcW = 512;
  let srcH = 512;
  let drawSource: CanvasImageSource;

  if (params.visual.kind === "video") {
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.src = params.visual.objectUrl;
    await new Promise<void>((resolve, reject) => {
      video.onloadeddata = () => resolve();
      video.onerror = () => reject(new Error("Could not load video frame."));
    });
    const targetTime = Math.max(
      0,
      Math.min(params.seekSec || 0, Math.max(0, (video.duration || 1) - 0.05))
    );
    if (targetTime > 0) {
      await new Promise<void>((resolve) => {
        video.onseeked = () => resolve();
        video.currentTime = targetTime;
        window.setTimeout(resolve, 600);
      });
    }
    srcW = video.videoWidth || 512;
    srcH = video.videoHeight || 512;
    drawSource = video;
  } else {
    const img = new Image();
    img.src = params.visual.objectUrl;
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Could not load image frame."));
    });
    srcW = img.naturalWidth || 512;
    srcH = img.naturalHeight || 512;
    drawSource = img;
  }

  const transform =
    params.motionPreset && params.motionPreset !== "none"
      ? computeMotionTransform(params.motionPreset, params.cycleT || 0)
      : null;

  ctx.save();
  if (transform) {
    ctx.translate(256 + transform.translateX, 256 + transform.translateY);
    ctx.rotate((transform.rotateDeg * Math.PI) / 180);
    ctx.scale(transform.scale, transform.scale);
    ctx.translate(-256, -256);
  }
  if (params.cropMode === "cover") {
    const { cropX, cropY, cropSizePx } = computeSquareCropRect(
      srcW,
      srcH,
      params.cropBox
    );
    ctx.drawImage(drawSource, cropX, cropY, cropSizePx, cropSizePx, 0, 0, 512, 512);
  } else {
    const scale = Math.min(512 / srcW, 512 / srcH);
    const drawW = srcW * scale;
    const drawH = srcH * scale;
    const dx = (512 - drawW) / 2;
    const dy = (512 - drawH) / 2;
    ctx.drawImage(drawSource, dx, dy, drawW, drawH);
  }
  ctx.restore();

  drawCaptionOnCanvas(ctx, params.caption, params.captionPosition);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Canvas export failed."))),
      params.outputMime,
      params.outputMime === "image/jpeg" ? 0.92 : undefined
    );
  });
  return new Uint8Array(await blob.arrayBuffer());
}

function toSafeUint8(data: Uint8Array | string): Uint8Array {
  if (typeof data === "string") {
    return new TextEncoder().encode(data);
  }
  const copy = new Uint8Array(data.byteLength);
  copy.set(data);
  return copy;
}

function uint8ToBlob(bytes: Uint8Array, type: string): Blob {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new Blob([copy.buffer], { type });
}

function buildSquareFilter(
  cropMode: CropMode,
  bgColor: string,
  visualWidth: number,
  visualHeight: number,
  cropBox?: SquareCropBox,
  fps?: number
): string {
  const fpsPart = fps ? `,fps=${fps}` : "";
  if (cropMode === "cover") {
    if (visualWidth > 0 && visualHeight > 0) {
      const { cropX, cropY, cropSizePx } = computeSquareCropRect(
        visualWidth,
        visualHeight,
        cropBox
      );
      return `crop=${cropSizePx}:${cropSizePx}:${cropX}:${cropY},scale=512:512:flags=lanczos${fpsPart}`;
    }
    return `scale=512:512:force_original_aspect_ratio=increase,crop=512:512${fpsPart}`;
  }
  return `scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=${bgColor}${fpsPart}`;
}

function getInputExtension(visual: VisualInput): string {
  const name = visual.name.toLowerCase();
  if (name.endsWith(".gif") || visual.mimeType === "image/gif") return "gif";
  if (name.endsWith(".webp") || visual.mimeType === "image/webp") return "webp";
  if (name.endsWith(".png") || visual.mimeType === "image/png") return "png";
  if (
    name.endsWith(".jpg") ||
    name.endsWith(".jpeg") ||
    visual.mimeType === "image/jpeg"
  )
    return "jpg";
  if (name.endsWith(".mov") || visual.mimeType === "video/quicktime") return "mov";
  if (name.endsWith(".webm") || visual.mimeType === "video/webm") return "webm";
  return "mp4";
}

export function getAudioExtension(audio: AudioInput): string {
  return inferAudioFileExtension(audio.name, audio.mimeType);
}

export function validateExportInputs(
  visual: VisualInput | null,
  audio: AudioInput | null,
  settings: StickerProjectSettings
): string[] {
  const errors: string[] = [];
  if (!visual) errors.push("Choose an image, GIF, or video clip above.");
  if (!audio) errors.push("Keep video audio, upload audio, or pick a sound.");

  const duration = Number(
    (settings.audioEndSec - settings.audioStartSec).toFixed(2)
  );
  if (duration < 0.4 || duration > 10.0) {
    errors.push(
      `Selected duration (${duration}s) must be between 0.4s and 10.0s.`
    );
  }
  if (visual && visual.sizeBytes > 60 * 1024 * 1024) {
    errors.push("Visual file exceeds the 60 MB browser safety limit.");
  }
  return errors;
}

export async function exportSynchronizedStickerBundle(params: {
  visual: VisualInput;
  audio: AudioInput;
  settings: StickerProjectSettings;
  onProgress: (pct: number, stage: string) => void;
}): Promise<ExportBundle> {
  const { visual, audio, settings, onProgress } = params;
  const validationErrors = validateExportInputs(visual, audio, settings);
  if (validationErrors.length > 0) {
    throw new Error(validationErrors.join(" "));
  }

  const targetDuration = Math.max(
    0.4,
    Math.min(10, Number((settings.audioEndSec - settings.audioStartSec).toFixed(3)))
  );

  onProgress(5, "Initializing FFmpeg WebAssembly...");
  const { ffmpeg } = await getLoadedFfmpeg((p, s) =>
    onProgress(Math.round(p * 0.25), s)
  );

  const warnings: string[] = [];
  const visualExt = getInputExtension(visual);
  const audioExt = getAudioExtension(audio);
  const visualFile = `input_visual.${visualExt}`;
  const staticMp4Png = "static_mp4.png";
  const staticWebpPng = "static_webp.png";
  const audioFile = `input_audio.${audioExt}`;
  const captionFile = "caption_overlay.png";

  const isStaticImage = visual.kind === "image";
  const { mp4Css, webpCss, mp4Hex, webpHex } = getBackgroundCss(
    settings.background
  );

  // Render cover.jpg directly on HTML5 Canvas (512x512 JPEG) for speed & WASM heap stability
  onProgress(28, "Generating 512×512 cover.jpg...");
  const coverJpgBytes = await renderSquareCanvasFrame({
    visual,
    cropMode: settings.cropMode,
    cropBox: settings.cropBox,
    bgCss: mp4Css,
    caption: settings.caption,
    captionPosition: settings.captionPosition,
    outputMime: "image/jpeg",
    seekSec: settings.coverFrameSec,
  });

  // Pre-render trimmed/effected audio via native OfflineAudioContext when possible
  // so mobile MediaRecorder WebM/M4A inputs and voice effects convert in ~50ms cleanly.
  let preparedWavUsed = false;
  let audioBytes: Uint8Array;
  let activeAudioFile = audioFile;
  try {
    onProgress(32, "Preparing synchronized audio track...");
    const { wavBlob } = await renderProcessedAudioWav({
      sourceBlob: audio.file,
      startSec: settings.audioStartSec,
      endSec: settings.audioEndSec,
      volume: settings.volume,
      playbackSpeed: settings.playbackSpeed,
      effect: settings.voiceEffect,
    });
    audioBytes = new Uint8Array(await wavBlob.arrayBuffer());
    activeAudioFile = "prepared_audio.wav";
    preparedWavUsed = true;
  } catch {
    audioBytes = new Uint8Array(await audio.file.arrayBuffer());
  }
  await ffmpeg.writeFile(activeAudioFile, audioBytes);

  const hasPhotoMotion = isStaticImage && settings.motionPreset !== "none";
  const motionFrameCount = 18;
  const extraCleanupFiles: string[] = [];

  let captionBytes: Uint8Array | null = null;
  if (isStaticImage && !hasPhotoMotion) {
    const mp4CanvasBytes = await renderSquareCanvasFrame({
      visual,
      cropMode: settings.cropMode,
      cropBox: settings.cropBox,
      bgCss: mp4Css,
      caption: settings.caption,
      captionPosition: settings.captionPosition,
      outputMime: "image/png",
    });
    const webpCanvasBytes = await renderSquareCanvasFrame({
      visual,
      cropMode: settings.cropMode,
      cropBox: settings.cropBox,
      bgCss: webpCss,
      caption: settings.caption,
      captionPosition: settings.captionPosition,
      outputMime: "image/png",
    });
    await ffmpeg.writeFile(staticMp4Png, mp4CanvasBytes);
    await ffmpeg.writeFile(staticWebpPng, webpCanvasBytes);
  } else if (hasPhotoMotion) {
    onProgress(35, `Rendering ${settings.motionPreset} animation frames...`);
    for (let f = 0; f < motionFrameCount; f++) {
      const cycleT = f / motionFrameCount;
      const num = String(f + 1).padStart(3, "0");
      const mp4Name = `mp4_m_${num}.png`;
      const webpName = `webp_m_${num}.png`;
      const [mp4F, webpF] = await Promise.all([
        renderSquareCanvasFrame({
          visual,
          cropMode: settings.cropMode,
          cropBox: settings.cropBox,
          bgCss: mp4Css,
          caption: settings.caption,
          captionPosition: settings.captionPosition,
          outputMime: "image/png",
          motionPreset: settings.motionPreset,
          cycleT,
        }),
        renderSquareCanvasFrame({
          visual,
          cropMode: settings.cropMode,
          cropBox: settings.cropBox,
          bgCss: webpCss,
          caption: settings.caption,
          captionPosition: settings.captionPosition,
          outputMime: "image/png",
          motionPreset: settings.motionPreset,
          cycleT,
        }),
      ]);
      await ffmpeg.writeFile(mp4Name, mp4F);
      await ffmpeg.writeFile(webpName, webpF);
      extraCleanupFiles.push(mp4Name, webpName);
    }
  } else {
    const visualBytes = new Uint8Array(await visual.file.arrayBuffer());
    await ffmpeg.writeFile(visualFile, visualBytes);
    captionBytes = await renderCaptionOverlayPng(
      settings.caption,
      settings.captionPosition
    );
    if (captionBytes) {
      await ffmpeg.writeFile(captionFile, captionBytes);
    }
  }

  const audioSeek = computeHybridSeek(settings.audioStartSec, targetDuration);
  const videoSeek = computeHybridSeek(settings.videoStartSec, targetDuration);
  const audioFilter = buildFfmpegAudioFilter({
    volume: settings.volume,
    effect: settings.voiceEffect,
    playbackSpeed: settings.playbackSpeed,
  });

  const recentLogs: string[] = [];
  const onLog = ({ message }: { message: string }) => {
    recentLogs.push(message);
    if (recentLogs.length > 25) recentLogs.shift();
  };
  ffmpeg.on("log", onLog);

  const execChecked = async (
    stepName: string,
    args: string[],
    timeoutMs = 45000
  ) => {
    let watchdogId: number | undefined;
    try {
      const execPromise = ffmpeg.exec(args, timeoutMs);
      const watchdogPromise = new Promise<never>((_, reject) => {
        watchdogId = window.setTimeout(() => {
          reject(
            new Error(
              `Timed out after ${Math.round(
                timeoutMs / 1000
              )}s on "${stepName}". On mobile, try a shorter clip (1–5s).`
            )
          );
        }, timeoutMs + 3000);
      });
      const code = await Promise.race([execPromise, watchdogPromise]);
      if (code !== 0) {
        const tail = recentLogs.slice(-6).join(" | ");
        throw new Error(`FFmpeg step "${stepName}" failed (exit ${code}): ${tail}`);
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : typeof err === "string" ? err : String(err);
      if (/memory access out of bounds|RuntimeError|Aborted|Timed out/i.test(msg)) {
        try {
          ffmpeg.terminate();
        } catch {
          // Ignore terminate error
        }
        ffmpegInstance = null;
        loadPromise = null;
      }
      throw new Error(`FFmpeg step "${stepName}" error: ${msg}`);
    } finally {
      if (watchdogId !== undefined) window.clearTimeout(watchdogId);
    }
  };

  try {
    const audioInputArgs = preparedWavUsed
      ? ["-i", activeAudioFile, "-vn", "-t", String(targetDuration)]
      : [
          "-ss",
          String(audioSeek.preSeekSec),
          "-i",
          activeAudioFile,
          "-ss",
          audioSeek.fineSeekStr,
          "-vn",
          "-t",
          String(targetDuration),
          "-af",
          audioFilter,
        ];

    // 1. Export audio.mp3 (44.1 kHz, 128 kbps stereo)
    onProgress(38, "Rendering audio.mp3 (44.1 kHz stereo)...");
    await execChecked("audio.mp3", [
      ...audioInputArgs,
      "-ar",
      "44100",
      "-ac",
      "2",
      "-b:a",
      "128k",
      "-y",
      "audio.mp3",
    ]);
    const audioMp3Bytes = toSafeUint8(await ffmpeg.readFile("audio.mp3"));

    // 2. Export audio.ogg (48 kHz, 32 kbps mono Opus)
    onProgress(52, "Rendering audio.ogg (48 kHz Opus)...");
    await execChecked("audio.ogg", [
      ...audioInputArgs,
      "-ar",
      "48000",
      "-ac",
      "1",
      "-c:a",
      "libopus",
      "-b:a",
      "32k",
      "-compression_level",
      "0",
      "-application",
      "audio",
      "-y",
      "audio.ogg",
    ]);
    const audioOggBytes = toSafeUint8(await ffmpeg.readFile("audio.ogg"));
    const soundSha256Base64 = await computeBase64Sha256(audioOggBytes);

    // 3. Export sticker.mp4 (512x512 H.264/AAC synchronized)
    onProgress(66, "Encoding synchronized sticker.mp4 (H.264/AAC)...");
    if (hasPhotoMotion) {
      await execChecked("sticker.mp4", [
        "-stream_loop",
        "-1",
        "-framerate",
        "12",
        "-i",
        "mp4_m_%03d.png",
        "-i",
        "audio.mp3",
        "-map",
        "0:v",
        "-map",
        "1:a",
        "-t",
        String(targetDuration),
        "-c:v",
        "libx264",
        "-preset",
        "ultrafast",
        "-pix_fmt",
        "yuv420p",
        "-crf",
        "24",
        "-c:a",
        "aac",
        "-b:a",
        "128k",
        "-movflags",
        "+faststart",
        "-shortest",
        "-y",
        "sticker.mp4",
      ]);
    } else if (isStaticImage) {
      await execChecked("sticker.mp4", [
        "-loop",
        "1",
        "-framerate",
        "12",
        "-t",
        String(targetDuration),
        "-i",
        staticMp4Png,
        "-i",
        "audio.mp3",
        "-map",
        "0:v",
        "-map",
        "1:a",
        "-t",
        String(targetDuration),
        "-c:v",
        "libx264",
        "-preset",
        "ultrafast",
        "-tune",
        "stillimage",
        "-pix_fmt",
        "yuv420p",
        "-crf",
        "24",
        "-c:a",
        "aac",
        "-b:a",
        "128k",
        "-movflags",
        "+faststart",
        "-shortest",
        "-y",
        "sticker.mp4",
      ]);
    } else {
      const mp4VisualArgs =
        visual.kind === "gif" || visual.kind === "webp-animated"
          ? [
              "-stream_loop",
              "-1",
              "-ss",
              String(videoSeek.preSeekSec),
              "-i",
              visualFile,
              "-ss",
              videoSeek.fineSeekStr,
            ]
          : [
              "-ss",
              String(videoSeek.preSeekSec),
              "-i",
              visualFile,
              "-ss",
              videoSeek.fineSeekStr,
            ];
      const mp4FilterBase = `${buildSquareFilter(
        settings.cropMode,
        mp4Hex,
        visual.width,
        visual.height,
        settings.cropBox,
        24
      )},setpts=PTS-STARTPTS`;

      if (captionBytes) {
        await execChecked("sticker.mp4", [
          ...mp4VisualArgs,
          "-i",
          "audio.mp3",
          "-i",
          captionFile,
          "-filter_complex",
          `[0:v]${mp4FilterBase},format=rgba[v0];[v0][2:v]overlay=0:0:format=auto,format=yuv420p[vout]`,
          "-map",
          "[vout]",
          "-map",
          "1:a",
          "-t",
          String(targetDuration),
          "-c:v",
          "libx264",
          "-preset",
          "ultrafast",
          "-crf",
          "24",
          "-c:a",
          "aac",
          "-b:a",
          "128k",
          "-movflags",
          "+faststart",
          "-shortest",
          "-y",
          "sticker.mp4",
        ]);
      } else {
        await execChecked("sticker.mp4", [
          ...mp4VisualArgs,
          "-i",
          "audio.mp3",
          "-vf",
          `${mp4FilterBase},format=yuv420p`,
          "-map",
          "0:v",
          "-map",
          "1:a",
          "-t",
          String(targetDuration),
          "-c:v",
          "libx264",
          "-preset",
          "ultrafast",
          "-crf",
          "24",
          "-c:a",
          "aac",
          "-b:a",
          "128k",
          "-movflags",
          "+faststart",
          "-shortest",
          "-y",
          "sticker.mp4",
        ]);
      }
    }
    const stickerMp4Bytes = toSafeUint8(await ffmpeg.readFile("sticker.mp4"));

    // 4. Export sticker.webp (512x512 adaptive animated WebP <= 950 KB)
    let stickerWebpBytes: Uint8Array = new Uint8Array(0);
    let webpFpsUsed = WEBP_ADAPTIVE_TIERS[0].fps;
    let webpQualityUsed = WEBP_ADAPTIVE_TIERS[0].quality;

    for (let i = 0; i < WEBP_ADAPTIVE_TIERS.length; i++) {
      const tier = WEBP_ADAPTIVE_TIERS[i];
      onProgress(
        78 + i * 4,
        `Encoding animated WebP (${tier.fps} FPS, Q${tier.quality})...`
      );

      if (hasPhotoMotion) {
        await execChecked(`sticker.webp-${tier.fps}fps`, [
          "-stream_loop",
          "-1",
          "-framerate",
          String(tier.fps),
          "-i",
          "webp_m_%03d.png",
          "-vf",
          "format=rgba",
          "-t",
          String(targetDuration),
          "-c:v",
          "libwebp",
          "-compression_level",
          "2",
          "-lossless",
          "0",
          "-q:v",
          String(tier.quality),
          "-loop",
          "0",
          "-an",
          "-y",
          "sticker.webp",
        ]);
      } else if (isStaticImage) {
        await execChecked(`sticker.webp-${tier.fps}fps`, [
          "-loop",
          "1",
          "-framerate",
          String(tier.fps),
          "-t",
          String(targetDuration),
          "-i",
          staticWebpPng,
          "-vf",
          "format=rgba",
          "-t",
          String(targetDuration),
          "-c:v",
          "libwebp",
          "-compression_level",
          "2",
          "-lossless",
          "0",
          "-q:v",
          String(tier.quality),
          "-loop",
          "0",
          "-an",
          "-y",
          "sticker.webp",
        ]);
      } else {
        const webpVisualArgs =
          visual.kind === "gif" || visual.kind === "webp-animated"
            ? [
                "-stream_loop",
                "-1",
                "-ss",
                String(videoSeek.preSeekSec),
                "-i",
                visualFile,
                "-ss",
                videoSeek.fineSeekStr,
              ]
            : [
                "-ss",
                String(videoSeek.preSeekSec),
                "-i",
                visualFile,
                "-ss",
                videoSeek.fineSeekStr,
              ];
        const webpFilterBase = `${buildSquareFilter(
          settings.cropMode,
          webpHex,
          visual.width,
          visual.height,
          settings.cropBox,
          tier.fps
        )},setpts=PTS-STARTPTS,format=rgba`;

        if (captionBytes) {
          await execChecked(`sticker.webp-${tier.fps}fps`, [
            ...webpVisualArgs,
            "-i",
            captionFile,
            "-filter_complex",
            `[0:v]${webpFilterBase}[v0];[v0][1:v]overlay=0:0:format=auto,format=rgba[vout]`,
            "-map",
            "[vout]",
            "-t",
            String(targetDuration),
            "-c:v",
            "libwebp",
            "-compression_level",
            "2",
            "-lossless",
            "0",
            "-q:v",
            String(tier.quality),
            "-loop",
            "0",
            "-an",
            "-y",
            "sticker.webp",
          ]);
        } else {
          await execChecked(`sticker.webp-${tier.fps}fps`, [
            ...webpVisualArgs,
            "-vf",
            webpFilterBase,
            "-t",
            String(targetDuration),
            "-c:v",
            "libwebp",
            "-compression_level",
            "2",
            "-lossless",
            "0",
            "-q:v",
            String(tier.quality),
            "-loop",
            "0",
            "-an",
            "-y",
            "sticker.webp",
          ]);
        }
      }

      stickerWebpBytes = toSafeUint8(await ffmpeg.readFile("sticker.webp"));
      webpFpsUsed = tier.fps;
      webpQualityUsed = tier.quality;

      if (stickerWebpBytes.byteLength <= WEBP_MAX_TARGET_BYTES) {
        break;
      }
    }

    if (stickerWebpBytes.byteLength > WEBP_MAX_TARGET_BYTES) {
      warnings.push(
        `Animated WebP is ${Math.round(
          stickerWebpBytes.byteLength / 1024
        )} KB (above 950 KB target even at 6 FPS / Q25). Try shortening duration for strict WebP sticker limits.`
      );
    }

    // Experimental WhatsApp EXIF + sound-sha256 WebP copy (isolated from standard WebP)
    onProgress(95, "Building & verifying experimental WebP EXIF metadata...");
    let experimentalWebpBlob: Blob | undefined;
    let metadataVerified = false;
    try {
      const injected = injectWhatsAppWebpExif(stickerWebpBytes, {
        "sticker-pack-id": `wss-${Date.now()}`,
        "sticker-pack-name": settings.packName || "WhatsApp Sound Stickers",
        "sticker-pack-publisher":
          settings.publisher || "whatsappsoundstickers.com",
        emojis: settings.emojis.length > 0 ? settings.emojis : ["🔊", "😄"],
        "sound-sha256": soundSha256Base64,
      });
      const verification = await verifyWhatsAppWebpExif(injected, audioOggBytes);
      metadataVerified =
        verification.validRiffWebp &&
        verification.vp8xExifFlagSet &&
        verification.hasTiffLittleEndianHeader &&
        verification.hasWhatsAppTag0x5741 &&
        verification.soundSha256MatchesOgg === true &&
        verification.errors.length === 0;
      experimentalWebpBlob = uint8ToBlob(injected, "image/webp");
      if (!metadataVerified && verification.errors.length > 0) {
        warnings.push(
          `Experimental EXIF verification warning: ${verification.errors[0]}`
        );
      }
    } catch (err) {
      warnings.push(
        `Experimental EXIF injection skipped: ${
          err instanceof Error ? err.message : String(err)
        }`
      );
    }

    onProgress(100, "All 5 synchronized outputs ready!");

    return {
      coverJpg: uint8ToBlob(coverJpgBytes, "image/jpeg"),
      audioMp3: uint8ToBlob(audioMp3Bytes, "audio/mpeg"),
      audioOgg: uint8ToBlob(audioOggBytes, "audio/ogg"),
      stickerMp4: uint8ToBlob(stickerMp4Bytes, "video/mp4"),
      stickerWebp: uint8ToBlob(stickerWebpBytes, "image/webp"),
      stickerWebpExperimental: experimentalWebpBlob,
      durationSec: targetDuration,
      soundSha256Base64,
      webpFpsUsed,
      webpQualityUsed,
      metadataVerified,
      warnings,
      createdAt: new Date().toISOString(),
    };
  } finally {
    ffmpeg.off("log", onLog);
    const cleanupTargets = [
      visualFile,
      staticMp4Png,
      staticWebpPng,
      audioFile,
      "prepared_audio.wav",
      captionFile,
      "audio.mp3",
      "audio.ogg",
      "sticker.mp4",
      "sticker.webp",
      ...extraCleanupFiles,
    ];
    await Promise.all(
      cleanupTargets.map((f) => ffmpeg.deleteFile(f).catch(() => undefined))
    );
  }
}
