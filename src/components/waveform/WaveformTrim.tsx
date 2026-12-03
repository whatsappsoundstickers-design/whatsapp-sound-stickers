"use client";

import React, { useRef } from "react";

interface WaveformTrimProps {
  peaks: number[];
  durationSec: number;
  startSec: number;
  endSec: number;
  currentTimeSec?: number;
  accentColor?: string;
  onChangeStart?: (nextStart: number) => void;
  onChangeEnd?: (nextEnd: number) => void;
}

export function WaveformTrim({
  peaks,
  durationSec,
  startSec,
  endSec,
  currentTimeSec = 0,
  accentColor = "#3155E8",
  onChangeStart,
  onChangeEnd,
}: WaveformTrimProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const safeDur = Math.max(0.4, durationSec || 1);
  const startPct = Math.max(0, Math.min(100, (startSec / safeDur) * 100));
  const endPct = Math.max(startPct, Math.min(100, (endSec / safeDur) * 100));
  const playheadPct = Math.max(
    0,
    Math.min(100, (currentTimeSec / safeDur) * 100)
  );

  const bars = peaks.length > 0 ? peaks : Array.from({ length: 48 }, () => 0.4);
  const interactive = Boolean(onChangeStart || onChangeEnd);

  const beginHandleDrag = (
    edge: "start" | "end",
    e: React.PointerEvent<HTMLButtonElement>
  ) => {
    if (!interactive) return;
    e.preventDefault();
    e.stopPropagation();

    const updateFromClientX = (clientX: number) => {
      const rect = trackRef.current?.getBoundingClientRect();
      if (!rect || rect.width <= 0) return;
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const sec = Number((ratio * safeDur).toFixed(1));
      if (edge === "start" && onChangeStart) {
        onChangeStart(sec);
      } else if (edge === "end" && onChangeEnd) {
        onChangeEnd(sec);
      }
    };

    const onMove = (ev: PointerEvent) => updateFromClientX(ev.clientX);
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  return (
    <div className="space-y-1.5">
      <div
        ref={trackRef}
        className="relative overflow-hidden rounded-xl border border-[#17172D]/15 bg-[#FFF9EC] px-2.5 py-2.5 select-none"
      >
        {/* Highlighted active trim window */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 top-0 border-x-2 border-[#FFD43B] bg-[#3155E8]/12"
          style={{
            left: `${startPct}%`,
            width: `${Math.max(2, endPct - startPct)}%`,
          }}
        />

        {/* Interactive left handle */}
        {onChangeStart && (
          <button
            type="button"
            aria-label="Drag trim start"
            onPointerDown={(e) => beginHandleDrag("start", e)}
            style={{ left: `calc(${startPct}% - 5px)` }}
            className="absolute bottom-1 top-1 z-20 w-2.5 cursor-ew-resize rounded-sm border border-[#17172D] bg-[#FFD43B] shadow-xs hover:scale-y-105"
          />
        )}

        {/* Interactive right handle */}
        {onChangeEnd && (
          <button
            type="button"
            aria-label="Drag trim end"
            onPointerDown={(e) => beginHandleDrag("end", e)}
            style={{ left: `calc(${endPct}% - 5px)` }}
            className="absolute bottom-1 top-1 z-20 w-2.5 cursor-ew-resize rounded-sm border border-[#17172D] bg-[#FFD43B] shadow-xs hover:scale-y-105"
          />
        )}

        {/* Playhead */}
        {currentTimeSec > 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1 top-1 z-10 w-0.5 bg-[#17172D]"
            style={{ left: `${playheadPct}%` }}
          />
        )}

        <div className="relative z-0 flex h-12 items-center gap-[3px]">
          {bars.map((peak, i) => {
            const barPct = (i / Math.max(1, bars.length - 1)) * 100;
            const inWindow = barPct >= startPct && barPct <= endPct;
            const heightPct = Math.max(16, Math.min(100, Math.round(peak * 100)));
            return (
              <span
                key={i}
                style={{
                  height: `${heightPct}%`,
                  backgroundColor: inWindow ? accentColor : "#CBD5E1",
                }}
                className="flex-1 rounded-full transition-colors"
              />
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] font-medium text-[#17172D]/60">
        <span>0.0s</span>
        <span className="rounded-full border border-[#17172D]/12 bg-white px-2.5 py-0.5 font-semibold text-[#17172D]">
          {startSec.toFixed(1)}s – {endSec.toFixed(1)}s ({(endSec - startSec).toFixed(1)}s)
        </span>
        <span>{safeDur.toFixed(1)}s</span>
      </div>
    </div>
  );
}
