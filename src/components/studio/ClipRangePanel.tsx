"use client";

import React, { useState } from "react";
import { ChevronDown, Crosshair, Pause, Play, Sliders, Volume2 } from "lucide-react";
import {
  AudioInput,
  StickerProjectSettings,
  VisualInput,
  VoiceEffect,
} from "@/types/sticker";
import { WaveformTrim } from "@/components/waveform/WaveformTrim";

interface ClipRangePanelProps {
  visual: VisualInput | null;
  audio: AudioInput | null;
  settings: StickerProjectSettings;
  previewTimeSec: number;
  isPlayingPreview: boolean;
  onTogglePreview: () => void;
  onChange: (next: StickerProjectSettings) => void;
  onOpenSoundDrawer?: () => void;
}

const VOICE_EFFECTS: Array<{ id: VoiceEffect; label: string; emoji: string }> = [
  { id: "normal", label: "Normal", emoji: "🎙️" },
  { id: "chipmunk", label: "Chipmunk", emoji: "🐿️" },
  { id: "deep", label: "Deep", emoji: "🗿" },
  { id: "echo", label: "Echo", emoji: "🔊" },
];

export function ClipRangePanel({
  visual,
  audio,
  settings,
  previewTimeSec,
  isPlayingPreview,
  onTogglePreview,
  onChange,
  onOpenSoundDrawer,
}: ClipRangePanelProps) {
  const [showAudioFine, setShowAudioFine] = useState(false);

  const maxAudioDur = audio ? Math.max(0.4, audio.durationSec) : 10;
  const selectedDur = Number(
    Math.max(0.4, settings.audioEndSec - settings.audioStartSec).toFixed(1)
  );

  const updateStart = (val: number) => {
    const safeStart = Math.max(0, Math.min(val, maxAudioDur - 0.4));
    const maxEnd = Math.min(maxAudioDur, safeStart + 10);
    const nextEnd = Math.max(
      safeStart + 0.4,
      Math.min(settings.audioEndSec, maxEnd)
    );
    const roundedStart = Number(safeStart.toFixed(1));
    onChange({
      ...settings,
      audioStartSec: roundedStart,
      audioEndSec: Number(nextEnd.toFixed(1)),
      ...(visual?.kind === "video" && audio?.source === "video"
        ? { videoStartSec: roundedStart, coverFrameSec: roundedStart }
        : {}),
    });
  };

  const updateEnd = (val: number) => {
    const minEnd = settings.audioStartSec + 0.4;
    const maxEnd = Math.min(maxAudioDur, settings.audioStartSec + 10);
    const safeEnd = Math.max(minEnd, Math.min(val, maxEnd));
    onChange({
      ...settings,
      audioEndSec: Number(safeEnd.toFixed(1)),
    });
  };

  const applyPresetDuration = (sec: number) => {
    const targetEnd = Math.min(maxAudioDur, settings.audioStartSec + sec);
    onChange({
      ...settings,
      audioEndSec: Number(
        Math.max(settings.audioStartSec + 0.4, targetEnd).toFixed(1)
      ),
    });
  };

  return (
    <div className="space-y-3 rounded-2xl border-2 border-[#17172D]/15 bg-[#FFF9EC]/75 p-3.5 sm:p-4">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-[var(--font-display)] text-xs font-extrabold uppercase tracking-wide text-[#17172D]">
            Clip Range
          </span>
          <span className="rounded-full border border-[#075E54]/25 bg-[#A8E6C2] px-2.5 py-0.5 text-[11px] font-extrabold text-[#075E54]">
            {selectedDur.toFixed(1)}s / max 10s
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden text-[11px] font-medium text-[#17172D]/60 sm:inline">
            Fits 5s MP4 Video + 10s Audio
          </span>
          {onOpenSoundDrawer && (
            <button
              type="button"
              onClick={onOpenSoundDrawer}
              className="inline-flex items-center gap-1 rounded-full border border-[#17172D]/15 bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#3155E8] hover:bg-[#EEF2FF]"
            >
              <Volume2 className="h-3 w-3" />
              {audio ? "Swap sound" : "Add sound"}
            </button>
          )}
        </div>
      </div>

      {/* Draggable Waveform Scrubber */}
      <WaveformTrim
        peaks={audio?.peaks || []}
        durationSec={maxAudioDur}
        startSec={settings.audioStartSec}
        endSec={settings.audioEndSec}
        currentTimeSec={previewTimeSec > 0 ? settings.audioStartSec + previewTimeSec : 0}
        onChangeStart={audio ? updateStart : undefined}
        onChangeEnd={audio ? updateEnd : undefined}
      />

      {/* Start / End Numeric Inputs + [now] + Preview Clip Button */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="inline-flex items-center gap-1">
            <span className="font-bold text-[#17172D]/70">Start</span>
            <input
              type="number"
              aria-label="Clip start time in seconds"
              min={0}
              max={Math.max(0, maxAudioDur - 0.4)}
              step={0.1}
              disabled={!audio}
              value={settings.audioStartSec}
              onChange={(e) => updateStart(Number(e.target.value))}
              className="w-16 rounded-lg border border-[#17172D]/20 bg-white px-2 py-1 text-center font-mono text-xs font-bold text-[#17172D] disabled:opacity-45"
            />
            <button
              type="button"
              disabled={!audio}
              onClick={() => updateStart(settings.coverFrameSec || 0)}
              title="Set Start to active frame / playhead"
              className="inline-flex items-center gap-0.5 rounded-lg border border-[#17172D]/20 bg-white px-2 py-1 text-[11px] font-bold text-[#075E54] hover:bg-[#A8E6C2]/40 disabled:opacity-45"
            >
              <Crosshair className="h-3 w-3" />
              now
            </button>
          </div>

          <div className="inline-flex items-center gap-1">
            <span className="font-bold text-[#17172D]/70">End</span>
            <input
              type="number"
              aria-label="Clip end time in seconds"
              min={settings.audioStartSec + 0.4}
              max={Math.min(maxAudioDur, settings.audioStartSec + 10)}
              step={0.1}
              disabled={!audio}
              value={settings.audioEndSec}
              onChange={(e) => updateEnd(Number(e.target.value))}
              className="w-16 rounded-lg border border-[#17172D]/20 bg-white px-2 py-1 text-center font-mono text-xs font-bold text-[#17172D] disabled:opacity-45"
            />
            <button
              type="button"
              disabled={!audio}
              onClick={() =>
                updateEnd(
                  settings.audioStartSec +
                    Math.max(0.4, previewTimeSec || selectedDur)
                )
              }
              title="Set End to preview position"
              className="inline-flex items-center gap-0.5 rounded-lg border border-[#17172D]/20 bg-white px-2 py-1 text-[11px] font-bold text-[#075E54] hover:bg-[#A8E6C2]/40 disabled:opacity-45"
            >
              <Crosshair className="h-3 w-3" />
              now
            </button>
          </div>
        </div>

        <button
          type="button"
          disabled={!visual || !audio}
          onClick={onTogglePreview}
          className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#17172D] bg-[#FFD43B] px-3.5 py-1.5 text-xs font-extrabold text-[#17172D] shadow-[2px_2px_0px_#17172D] transition-transform hover:-translate-y-0.5 disabled:opacity-45"
        >
          {isPlayingPreview ? (
            <>
              <Pause className="h-3.5 w-3.5" />
              Stop
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 fill-current" />
              Preview clip
            </>
          )}
        </button>
      </div>

      {/* Compact Quick Length + Voice Filter + Audio Fine-Tune Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#17172D]/10 pt-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-1">
          {[1.5, 3, 5, 10].map((sec) => (
            <button
              key={sec}
              type="button"
              disabled={!audio}
              onClick={() => applyPresetDuration(sec)}
              className={`rounded-lg border px-2 py-0.5 text-[11px] font-bold transition-colors disabled:opacity-45 ${
                Math.abs(selectedDur - sec) < 0.2
                  ? "border-[#17172D] bg-[#FFD43B] text-[#17172D]"
                  : "border-[#17172D]/15 bg-white text-[#17172D]/80 hover:bg-slate-50"
              }`}
            >
              {sec}s
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {VOICE_EFFECTS.map((eff) => (
            <button
              key={eff.id}
              type="button"
              onClick={() => onChange({ ...settings, voiceEffect: eff.id })}
              className={`rounded-lg border px-2 py-0.5 text-[11px] transition-colors ${
                settings.voiceEffect === eff.id
                  ? "border-[#17172D] bg-[#FFD43B] font-bold text-[#17172D]"
                  : "border-[#17172D]/15 bg-white font-medium text-[#17172D]/75 hover:bg-slate-50"
              }`}
            >
              <span aria-hidden="true">{eff.emoji} </span>
              {eff.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setShowAudioFine((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#17172D]/15 bg-white px-2 py-0.5 text-[11px] font-semibold text-[#17172D]/75 hover:bg-slate-50"
          >
            <Sliders className="h-3 w-3" />
            Vol/Speed
            <ChevronDown
              className={`h-3 w-3 transition-transform ${
                showAudioFine ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>
      </div>

      {showAudioFine && (
        <div className="grid gap-2.5 pt-1 sm:grid-cols-2">
          <label className="rounded-xl border border-[#17172D]/12 bg-white p-2.5 text-xs">
            <div className="flex items-center justify-between font-semibold text-[#17172D]">
              <span>Volume Boost</span>
              <span>{Math.round(settings.volume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.2}
              max={2.0}
              step={0.05}
              value={settings.volume}
              onChange={(e) =>
                onChange({ ...settings, volume: Number(e.target.value) })
              }
              className="mt-1.5 w-full accent-[#3155E8]"
            />
          </label>
          <label className="rounded-xl border border-[#17172D]/12 bg-white p-2.5 text-xs">
            <div className="flex items-center justify-between font-semibold text-[#17172D]">
              <span>Playback Speed</span>
              <span>{settings.playbackSpeed.toFixed(2)}×</span>
            </div>
            <input
              type="range"
              min={0.75}
              max={1.5}
              step={0.05}
              value={settings.playbackSpeed}
              onChange={(e) =>
                onChange({ ...settings, playbackSpeed: Number(e.target.value) })
              }
              className="mt-1.5 w-full accent-[#3155E8]"
            />
          </label>
        </div>
      )}
    </div>
  );
}
