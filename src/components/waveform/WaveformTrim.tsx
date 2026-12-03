"use client";

import React from "react";

interface WaveformTrimProps {
  peaks: number[];
  durationSec: number;
  startSec: number;
  endSec: number;
  currentTimeSec?: number;
  accentColor?: string;
}

export function WaveformTrim({
  peaks,
  durationSec,
  startSec,
  endSec,
  currentTimeSec = 0,
  accentColor = "#3155E8",
}: WaveformTrimProps) {
  const safeDur = Math.max(0.4, durationSec || 1);
  const startPct = Math.max(0, Math.min(100, (startSec / safeDur) * 100));
  const endPct = Math.max(startPct, Math.min(100, (endSec / safeDur) * 100));
  const playheadPct = Math.max(
    0,
    Math.min(100, (currentTimeSec / safeDur) * 100)
  );

  const bars = peaks.length > 0 ? peaks : Array.from({ length: 48 }, () => 0.4);

  return (
    <div className="relative overflow-hidden rounded-xl border border-[#17172D]/12 bg-[#FFF9EC]/75 p-3">
      {/* Highlighted active trim region */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 top-0 bg-[#FFD43B]/25"
        style={{
          left: `${startPct}%`,
          width: `${Math.max(2, endPct - startPct)}%`,
        }}
      />

      {/* Playhead */}
      {currentTimeSec > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1 top-1 z-10 w-0.5 bg-slate-900"
          style={{ left: `${playheadPct}%` }}
        />
      )}

      <div className="relative z-0 flex h-14 items-center gap-[3px]">
        {bars.map((peak, i) => {
          const barPct = (i / Math.max(1, bars.length - 1)) * 100;
          const inWindow = barPct >= startPct && barPct <= endPct;
          const heightPct = Math.max(14, Math.min(100, Math.round(peak * 100)));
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

      <div className="mt-2 flex items-center justify-between text-[11px] font-medium text-slate-500">
        <span>0.0s</span>
        <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-semibold text-slate-700">
          Selected: {(endSec - startSec).toFixed(1)}s ({startSec.toFixed(1)}s –{" "}
          {endSec.toFixed(1)}s)
        </span>
        <span>{safeDur.toFixed(1)}s</span>
      </div>
    </div>
  );
}
