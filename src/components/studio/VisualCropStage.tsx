"use client";

import React, { useRef, useState } from "react";
import { Crosshair, Eye, EyeOff, Maximize2, Minimize2 } from "lucide-react";
import {
  CropMode,
  SquareCropBox,
  StickerProjectSettings,
  VisualInput,
} from "@/types/sticker";
import {
  DEFAULT_CROP_BOX,
  clampCropBox,
  computeCropPercentages,
  computeSquareCropRect,
} from "@/lib/canvas/crop";

interface VisualCropStageProps {
  visual: VisualInput;
  settings: StickerProjectSettings;
  onChange: (next: StickerProjectSettings) => void;
}

export function VisualCropStage({
  visual,
  settings,
  onChange,
}: VisualCropStageProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [showCropBox, setShowCropBox] = useState(true);
  const [videoTimeSec, setVideoTimeSec] = useState(settings.coverFrameSec || 0);

  const srcW = Math.max(16, visual.width || 512);
  const srcH = Math.max(16, visual.height || 512);
  const activeCropBox = settings.cropBox || DEFAULT_CROP_BOX;
  const pct = computeCropPercentages(srcW, srcH, activeCropBox);

  const updateCropBox = (nextBox: SquareCropBox) => {
    onChange({
      ...settings,
      cropMode: "cover",
      cropBox: clampCropBox(nextBox),
    });
  };

  const handlePanStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (settings.cropMode !== "cover" || !showCropBox) return;
    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;

    const { maxX, maxY } = computeSquareCropRect(srcW, srcH, activeCropBox);
    const scaleX = srcW / rect.width;
    const scaleY = srcH / rect.height;

    const onMove = (ev: PointerEvent) => {
      const dxPx = (ev.clientX - startX) * scaleX;
      const dyPx = (ev.clientY - startY) * scaleY;
      const nextX = maxX > 0 ? activeCropBox.x + dxPx / maxX : 0.5;
      const nextY = maxY > 0 ? activeCropBox.y + dyPx / maxY : 0.5;
      updateCropBox({ ...activeCropBox, x: nextX, y: nextY });
    };

    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const handleResizeStart = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (settings.cropMode !== "cover" || !showCropBox) return;
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;

    const minRenderedDim = Math.min(rect.width, rect.height);
    const startSize = activeCropBox.size;

    const onMove = (ev: PointerEvent) => {
      const delta = Math.max(ev.clientX - startX, ev.clientY - startY);
      const nextSize = startSize + delta / Math.max(40, minRenderedDim);
      updateCropBox({ ...activeCropBox, size: nextSize });
    };

    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const handleUseCurrentFrame = () => {
    const t = videoRef.current
      ? Number(videoRef.current.currentTime.toFixed(1))
      : videoTimeSec;
    onChange({
      ...settings,
      coverFrameSec: t,
      videoStartSec: t,
    });
  };

  const toggleCropMode = (mode: CropMode) => {
    onChange({
      ...settings,
      cropMode: mode,
      ...(mode === "cover" && !settings.cropBox ? { cropBox: DEFAULT_CROP_BOX } : {}),
    });
    if (mode === "cover") setShowCropBox(true);
  };

  return (
    <div className="space-y-2.5">
      {/* Matte Midnight Navy Frame Stage */}
      <div className="flex min-h-[220px] items-center justify-center overflow-hidden rounded-2xl border-2 border-[#17172D] bg-[#17172D] p-3">
        <div
          ref={frameRef}
          style={{ aspectRatio: `${srcW} / ${srcH}` }}
          className="relative max-h-[300px] max-w-full overflow-hidden rounded-lg bg-black/40"
        >
          {visual.kind === "video" ? (
            <video
              ref={videoRef}
              src={visual.objectUrl}
              controls
              playsInline
              muted
              onTimeUpdate={(e) =>
                setVideoTimeSec(Number(e.currentTarget.currentTime.toFixed(1)))
              }
              className="block h-full w-full object-contain"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={visual.objectUrl}
              alt={visual.name}
              draggable={false}
              className="block h-full w-full select-none object-contain"
            />
          )}

          {/* Interactive 512x512 Square Crop Overlay */}
          {settings.cropMode === "cover" && showCropBox && (
            <div
              onPointerDown={handlePanStart}
              role="region"
              aria-label="Square sticker crop area — drag to reposition"
              style={{
                left: `${pct.boxLeftPct}%`,
                top: `${pct.boxTopPct}%`,
                width: `${pct.boxWidthPct}%`,
                height: `${pct.boxHeightPct}%`,
                boxShadow: "0 0 0 9999px rgba(23, 23, 45, 0.52)",
              }}
              className="absolute z-10 cursor-move rounded-md border-2 border-[#FFD43B] touch-none"
            >
              {/* Subtle 3x3 rule-of-thirds grid */}
              <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                {Array.from({ length: 9 }).map((_, idx) => (
                  <span
                    key={idx}
                    className="border border-white/20"
                  />
                ))}
              </div>

              {/* Corner resize handle */}
              <button
                type="button"
                aria-label="Resize square crop box"
                onPointerDown={handleResizeStart}
                className="absolute -bottom-2 -right-2 flex h-5 w-5 cursor-nwse-resize items-center justify-center rounded-full border-2 border-[#17172D] bg-[#FFD43B] shadow-sm"
              />
            </div>
          )}
        </div>
      </div>

      {/* Frame & Crop Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#17172D]/12 bg-[#FFF9EC] px-3 py-2 text-xs">
        <div className="flex flex-wrap items-center gap-2 font-semibold text-[#17172D]/80">
          <span>Sticker picture (512×512)</span>
          {visual.kind === "video" && (
            <span className="rounded-md border border-[#17172D]/15 bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-[#3155E8]">
              frame at {videoTimeSec.toFixed(1)}s
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {visual.kind === "video" && (
            <button
              type="button"
              onClick={handleUseCurrentFrame}
              className="inline-flex items-center gap-1 rounded-lg border border-[#17172D]/20 bg-white px-2.5 py-1 text-[11px] font-bold text-[#17172D] transition-colors hover:bg-[#FFD43B]/40"
            >
              <Crosshair className="h-3 w-3 text-[#3155E8]" />
              Use current frame
            </button>
          )}

          {settings.cropMode === "cover" && (
            <button
              type="button"
              onClick={() => setShowCropBox((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#17172D]/20 bg-white px-2.5 py-1 text-[11px] font-bold text-[#17172D] transition-colors hover:bg-slate-50"
            >
              {showCropBox ? (
                <>
                  <EyeOff className="h-3 w-3" />
                  Hide crop box
                </>
              ) : (
                <>
                  <Eye className="h-3 w-3" />
                  Show crop box
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() =>
              toggleCropMode(settings.cropMode === "cover" ? "contain" : "cover")
            }
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors ${
              settings.cropMode === "cover"
                ? "border-[#17172D] bg-[#FFD43B] text-[#17172D]"
                : "border-[#17172D]/20 bg-white text-[#17172D] hover:bg-slate-50"
            }`}
          >
            {settings.cropMode === "cover" ? (
              <>
                <Minimize2 className="h-3 w-3" />
                Fill Square
              </>
            ) : (
              <>
                <Maximize2 className="h-3 w-3" />
                Fit Whole
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
