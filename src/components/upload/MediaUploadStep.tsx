"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ClipboardPaste,
  Film,
  Image as ImageIcon,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { MediaKind, VisualInput } from "@/types/sticker";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface MediaUploadStepProps {
  visual: VisualInput | null;
  onSelectVisual: (visual: VisualInput | null) => void;
  onNextStep?: () => void;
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
  onNextStep,
}: MediaUploadStepProps) {
  const { t } = useI18n();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-[var(--font-display)] text-base font-bold text-[#17172D]">
          {t.step1Title}
        </h3>
        <span className="inline-flex items-center gap-1 rounded-full border border-[#17172D]/10 bg-[#FFF9EC] px-2.5 py-0.5 text-[11px] font-semibold text-[#17172D]/70">
          <ClipboardPaste className="h-3 w-3 text-[#3155E8]" />
          Paste Ctrl+V / ⌘V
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
          className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-8 text-center transition-all ${
            dragging
              ? "border-[#3155E8] bg-[#EEF2FF]"
              : "border-[#17172D]/20 bg-[#FFF9EC]/75 hover:border-[#3155E8]/55 hover:bg-[#FFF9EC]"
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

          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFD43B] text-[#17172D] shadow-xs ring-1 ring-[#17172D]/15">
            <UploadCloud className="h-6 w-6" />
          </div>

          <p className="mt-3.5 font-[var(--font-display)] text-base font-bold text-[#17172D] sm:text-lg">
            {t.dropTitle}
          </p>
          <p className="mt-1 max-w-sm text-xs text-[#17172D]/65">
            {t.dropSubtitle}
          </p>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-4 inline-flex items-center justify-center rounded-xl bg-[#3155E8] px-5 py-2.5 text-xs font-bold text-white shadow-sm shadow-[#3155E8]/25 transition-all hover:-translate-y-0.5 hover:bg-[#2240C4] sm:text-sm"
          >
            {t.browseBtn}
          </button>
        </div>
      ) : (
        <div className="space-y-3 rounded-2xl border border-[#A8E6C2] bg-[#A8E6C2]/20 p-4">
          <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3.5">
              <div className="studio-checkerboard relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-200 shadow-xs">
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
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <p className="truncate text-sm font-bold text-[#17172D]">
                    {visual.name}
                  </p>
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px] font-medium text-slate-600">
                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100/80 px-2 py-0.5 text-emerald-900">
                    {visual.kind === "video" ? (
                      <Film className="h-3 w-3" />
                    ) : (
                      <ImageIcon className="h-3 w-3" />
                    )}
                    {visual.kind.toUpperCase()}
                  </span>
                  <span className="rounded-md bg-white px-2 py-0.5 ring-1 ring-slate-200/80">
                    {visual.width}×{visual.height}
                  </span>
                  <span className="rounded-md bg-white px-2 py-0.5 ring-1 ring-slate-200/80">
                    {(visual.sizeBytes / 1024).toFixed(0)} KB
                  </span>
                  {visual.durationSec ? (
                    <span className="rounded-md bg-white px-2 py-0.5 ring-1 ring-slate-200/80">
                      {visual.durationSec}s
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => onSelectVisual(null)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Replace
              </button>
              {onNextStep && (
                <button
                  type="button"
                  onClick={onNextStep}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#17172D] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
                >
                  Next: Sound
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
