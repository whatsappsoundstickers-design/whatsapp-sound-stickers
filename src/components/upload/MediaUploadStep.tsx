"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardPaste,
  Film,
  Image as ImageIcon,
  Sparkles,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { MediaKind, SampleTemplate, VisualInput } from "@/types/sticker";
import { SAMPLE_TEMPLATES, renderSampleToPngFile } from "@/lib/canvas/samples";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface MediaUploadStepProps {
  visual: VisualInput | null;
  onSelectVisual: (visual: VisualInput | null) => void;
  onSelectSamplePreset?: (sample: SampleTemplate) => void;
}

const ACCEPTED_TYPES =
  "image/png,image/jpeg,image/webp,image/gif,video/mp4,video/quicktime,video/webm";

async function inspectMediaFile(file: File): Promise<VisualInput> {
  const lower = file.name.toLowerCase();
  const mime = file.type.toLowerCase();

  let kind: MediaKind | null = null;
  if (mime === "image/gif" || lower.endsWith(".gif")) {
    kind = "gif";
  } else if (mime === "image/webp" || lower.endsWith(".webp")) {
    // Inspect WebP bytes for ANIM chunk to tell static vs animated WebP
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
      "Unsupported file format. Please choose PNG, JPG, WebP, GIF, MP4, MOV, or WebM."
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

export function MediaUploadStep({
  visual,
  onSelectVisual,
  onSelectSamplePreset,
}: MediaUploadStepProps) {
  const { t } = useI18n();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingSampleId, setLoadingSampleId] = useState<string | null>(null);

  const handleFile = useCallback(
    async (file: File) => {
      setError(null);
      try {
        const parsed = await inspectMediaFile(file);
        onSelectVisual(parsed);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Invalid media file.");
      }
    },
    [onSelectVisual]
  );

  // Global clipboard paste support (Ctrl+V / Cmd+V)
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.kind === "file") {
          const f = item.getAsFile();
          if (f && (f.type.startsWith("image/") || f.type.startsWith("video/"))) {
            e.preventDefault();
            void handleFile(f);
            break;
          }
        }
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [handleFile]);

  const handleSampleClick = async (sample: SampleTemplate) => {
    setError(null);
    setLoadingSampleId(sample.id);
    try {
      const file = await renderSampleToPngFile(sample);
      const parsed = await inspectMediaFile(file);
      onSelectVisual(parsed);
      onSelectSamplePreset?.(sample);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load sample template."
      );
    } finally {
      setLoadingSampleId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#17172D] bg-[#FFD43B] font-[var(--font-display)] text-sm font-extrabold text-[#17172D]">
            1
          </span>
          <h3 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
            {t.step1Title}
          </h3>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-[#17172D]/30 bg-[#FFF9EC] px-2.5 py-1 text-xs font-semibold text-[#17172D]/80">
          <ClipboardPaste className="h-3.5 w-3.5 text-[#3155E8]" />
          Tip: Ctrl+V / ⌘V pastes images
        </span>
      </div>

      {!visual ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const dropped = e.dataTransfer.files?.[0];
            if (dropped) void handleFile(dropped);
          }}
          className={`bg-checkerboard relative flex flex-col items-center justify-center rounded-2xl border-[2.5px] border-dashed px-4 py-8 text-center transition-colors ${
            dragging
              ? "border-[#3155E8] bg-[#3155E8]/10"
              : "border-[#17172D]/60 hover:border-[#17172D]"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_TYPES}
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleFile(f);
              e.target.value = "";
            }}
          />

          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#17172D] bg-[#FFD43B] shadow-[3px_3px_0px_#17172D]">
            <UploadCloud className="h-7 w-7 text-[#17172D]" />
          </div>

          <p className="mt-3 font-[var(--font-display)] text-base font-extrabold text-[#17172D] sm:text-lg">
            {t.dropTitle}
          </p>
          <p className="mt-1 text-xs font-medium text-[#17172D]/75 sm:text-sm">
            {t.dropSubtitle}
          </p>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="neo-btn mt-4 rounded-xl bg-[#3155E8] px-5 py-2.5 text-sm text-white"
          >
            {t.browseBtn}
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4 rounded-2xl border-2 border-[#17172D] bg-[#FFF9EC] p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <div className="bg-checkerboard relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 border-[#17172D]">
              {visual.kind === "video" ? (
                <video
                  src={visual.objectUrl}
                  muted
                  loop
                  autoPlay
                  playsInline
                  className="h-full w-full object-contain"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={visual.objectUrl}
                  alt={visual.name}
                  className="h-full w-full object-contain"
                />
              )}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#075E54]" />
                <p className="truncate font-[var(--font-display)] text-sm font-extrabold text-[#17172D]">
                  {visual.name}
                </p>
              </div>
              <div className="mt-1 flex flex-wrap gap-1.5 text-[11px] font-bold">
                <span className="inline-flex items-center gap-1 rounded-md border border-[#17172D] bg-[#A8E6C2] px-2 py-0.5 text-[#17172D]">
                  {visual.kind === "video" ? (
                    <Film className="h-3 w-3" />
                  ) : (
                    <ImageIcon className="h-3 w-3" />
                  )}
                  {visual.kind.toUpperCase()}
                </span>
                <span className="rounded-md border border-[#17172D]/30 bg-white px-2 py-0.5">
                  {visual.width}×{visual.height}
                </span>
                <span className="rounded-md border border-[#17172D]/30 bg-white px-2 py-0.5">
                  {(visual.sizeBytes / 1024).toFixed(0)} KB
                </span>
                {visual.durationSec ? (
                  <span className="rounded-md border border-[#17172D]/30 bg-white px-2 py-0.5">
                    {visual.durationSec}s source
                  </span>
                ) : null}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectVisual(null)}
              className="neo-btn inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs text-[#17172D]"
            >
              <Trash2 className="h-3.5 w-3.5 text-[#F45C9A]" />
              Replace Media
            </button>
          </div>
        </div>
      )}

      {/* Sample templates bar */}
      <div className="rounded-2xl border-2 border-[#17172D]/20 bg-[#FFF3D6]/70 p-3">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-[#17172D]/80">
          <Sparkles className="h-3.5 w-3.5 text-[#F45C9A]" />
          {t.samplesHint}
        </div>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_TEMPLATES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              disabled={loadingSampleId === sample.id}
              onClick={() => void handleSampleClick(sample)}
              className="neo-card-sm inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-left transition-transform hover:-translate-y-0.5 hover:bg-[#FFD43B]/35"
            >
              <span className="text-lg" aria-hidden="true">
                {sample.emoji}
              </span>
              <span className="whitespace-nowrap text-xs font-extrabold text-[#17172D]">
                {loadingSampleId === sample.id ? "Loading..." : sample.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border-2 border-[#17172D] bg-[#F45C9A]/15 p-3 text-xs font-bold text-[#17172D]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F45C9A]" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
