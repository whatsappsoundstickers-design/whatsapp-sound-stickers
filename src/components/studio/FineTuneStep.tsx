"use client";

import React, { useState } from "react";
import { ArrowLeft, ChevronDown, Info, Sliders } from "lucide-react";
import {
  AudioInput,
  BackgroundStyle,
  CropMode,
  StickerProjectSettings,
  VisualInput,
  VoiceEffect,
} from "@/types/sticker";
import { WaveformTrim } from "@/components/waveform/WaveformTrim";
import { MOTION_PRESETS } from "@/lib/canvas/motion";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface FineTuneStepProps {
  visual: VisualInput | null;
  audio: AudioInput | null;
  settings: StickerProjectSettings;
  onChange: (next: StickerProjectSettings) => void;
  onBackStep?: () => void;
}

const VOICE_EFFECTS: Array<{ id: VoiceEffect; label: string; emoji: string }> = [
  { id: "normal", label: "Normal", emoji: "🎙️" },
  { id: "chipmunk", label: "Chipmunk", emoji: "🐿️" },
  { id: "deep", label: "Deep", emoji: "🗿" },
  { id: "echo", label: "Echo", emoji: "🔊" },
];

const BACKGROUNDS: Array<{ id: BackgroundStyle; label: string; swatch: string }> = [
  { id: "transparent", label: "Transparent (WebP)", swatch: "studio-checkerboard" },
  { id: "cream", label: "Cream", swatch: "bg-[#FFF9EC]" },
  { id: "dark", label: "Navy", swatch: "bg-[#17172D]" },
  { id: "yellow", label: "Yellow", swatch: "bg-[#FFD43B]" },
  { id: "pink", label: "Pink", swatch: "bg-[#F45C9A]" },
  { id: "blue", label: "Blue", swatch: "bg-[#3155E8]" },
];

export function FineTuneStep({
  visual,
  audio,
  settings,
  onChange,
  onBackStep,
}: FineTuneStepProps) {
  const { t } = useI18n();
  const [showAdvanced, setShowAdvanced] = useState(false);

  const maxAudioDur = audio ? Math.max(0.4, audio.durationSec) : 10;
  const selectedDur = Number(
    (settings.audioEndSec - settings.audioStartSec).toFixed(2)
  );

  const updateStart = (val: number) => {
    const safeStart = Math.max(0, Math.min(val, maxAudioDur - 0.4));
    const maxEnd = Math.min(maxAudioDur, safeStart + 10);
    const nextEnd = Math.max(
      safeStart + 0.4,
      Math.min(settings.audioEndSec, maxEnd)
    );
    const roundedStart = Number(safeStart.toFixed(2));
    onChange({
      ...settings,
      audioStartSec: roundedStart,
      audioEndSec: Number(nextEnd.toFixed(2)),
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
      audioEndSec: Number(safeEnd.toFixed(2)),
    });
  };

  const applyPresetDuration = (sec: number) => {
    const targetEnd = Math.min(maxAudioDur, settings.audioStartSec + sec);
    onChange({
      ...settings,
      audioEndSec: Number(
        Math.max(settings.audioStartSec + 0.4, targetEnd).toFixed(2)
      ),
    });
  };

  return (
    <div className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-[var(--font-display)] text-base font-bold text-[#17172D]">
          {t.step3Title}
        </h3>
        <span className="rounded-full border border-[#17172D]/12 bg-[#FFF9EC] px-2.5 py-0.5 text-xs font-bold text-[#17172D]">
          {selectedDur.toFixed(1)}s clip
        </span>
      </div>

      {/* Photo Animation Motion Presets */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="block text-xs font-semibold uppercase tracking-wide text-[#17172D]/60">
            {t.motionLabel}
          </span>
          {visual && visual.kind !== "image" && (
            <span className="text-[11px] font-medium text-[#17172D]/60">
              Using {visual.kind.toUpperCase()} motion
            </span>
          )}
        </div>
        <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
          {MOTION_PRESETS.map((m) => (
            <button
              key={m.id}
              type="button"
              disabled={Boolean(visual && visual.kind !== "image")}
              onClick={() => onChange({ ...settings, motionPreset: m.id })}
              className={`min-w-0 truncate rounded-xl border px-1.5 py-2 text-[11px] transition-all disabled:opacity-45 sm:px-2 sm:text-xs ${
                settings.motionPreset === m.id
                  ? "border-[#17172D]/40 bg-[#A8E6C2]/55 font-bold text-[#17172D]"
                  : "border-[#17172D]/10 bg-white font-medium text-[#17172D]/80 hover:border-[#3155E8]/45 hover:bg-[#FFF9EC]/50"
              }`}
            >
              <span className="mr-1" aria-hidden="true">
                {m.emoji}
              </span>
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Voice effects */}
      <div className="space-y-2">
        <span className="block text-xs font-semibold uppercase tracking-wide text-[#17172D]/60">
          {t.voiceLabel}
        </span>
        <div className="grid grid-cols-2 gap-1 rounded-xl border border-[#17172D]/10 bg-[#FFF9EC] p-1 sm:grid-cols-4">
          {VOICE_EFFECTS.map((eff) => (
            <button
              key={eff.id}
              type="button"
              onClick={() => onChange({ ...settings, voiceEffect: eff.id })}
              className={`rounded-lg px-3 py-2 text-xs transition-all ${
                settings.voiceEffect === eff.id
                  ? "bg-[#FFD43B] font-bold text-[#17172D] shadow-xs"
                  : "font-medium text-[#17172D]/75 hover:bg-white/60 hover:text-[#17172D]"
              }`}
            >
              <span className="mr-1.5" aria-hidden="true">
                {eff.emoji}
              </span>
              {eff.label}
            </button>
          ))}
        </div>
      </div>

      {/* Quick length & background */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#17172D]/12 bg-[#FFF9EC]/75 px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-semibold text-[#17172D]/75">
            {t.lengthLabel}
          </span>
          {[1.5, 3, 5, 10].map((sec) => (
            <button
              key={sec}
              type="button"
              disabled={!audio}
              onClick={() => applyPresetDuration(sec)}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors disabled:opacity-45 ${
                Math.abs(selectedDur - sec) < 0.2
                  ? "bg-[#FFD43B] text-[#17172D] ring-1 ring-[#17172D]/20"
                  : "border border-[#17172D]/12 bg-white text-[#17172D] hover:bg-slate-50"
              }`}
            >
              {sec}s
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[#17172D]/75">Bg:</span>
          {BACKGROUNDS.map((bg) => (
            <button
              key={bg.id}
              type="button"
              title={bg.label}
              aria-label={`Background ${bg.label}`}
              onClick={() => onChange({ ...settings, background: bg.id })}
              className={`h-5 w-5 rounded-full border border-[#17172D]/25 transition-transform ${bg.swatch} ${
                settings.background === bg.id
                  ? "ring-2 ring-[#3155E8] ring-offset-2"
                  : "hover:scale-105"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Collapsible More Tweaks */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/50">
        <button
          type="button"
          onClick={() => setShowAdvanced((s) => !s)}
          aria-expanded={showAdvanced}
          className="flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100/70"
        >
          <span className="inline-flex items-center gap-1.5">
            <Sliders className="h-3.5 w-3.5 text-slate-500" />
            {t.moreTweaks}
          </span>
          <ChevronDown
            className={`h-4 w-4 text-slate-500 transition-transform ${
              showAdvanced ? "rotate-180" : ""
            }`}
          />
        </button>

        {showAdvanced && (
          <div className="space-y-3 border-t border-slate-200 p-3.5">
            <WaveformTrim
              peaks={audio?.peaks || []}
              durationSec={maxAudioDur}
              startSec={settings.audioStartSec}
              endSec={settings.audioEndSec}
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="rounded-xl border border-slate-200 bg-white p-3">
                <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                  <span>Audio Start (s)</span>
                  <span className="font-semibold text-emerald-700">
                    {settings.audioStartSec.toFixed(1)}s
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={Math.max(0, maxAudioDur - 0.4)}
                  step={0.1}
                  disabled={!audio}
                  value={settings.audioStartSec}
                  onChange={(e) => updateStart(Number(e.target.value))}
                  className="mt-2 w-full accent-emerald-600"
                />
              </label>

              <label className="rounded-xl border border-slate-200 bg-white p-3">
                <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                  <span>Audio End (s)</span>
                  <span className="font-semibold text-emerald-700">
                    {settings.audioEndSec.toFixed(1)}s
                  </span>
                </div>
                <input
                  type="range"
                  min={Math.min(maxAudioDur, settings.audioStartSec + 0.4)}
                  max={Math.min(maxAudioDur, settings.audioStartSec + 10)}
                  step={0.1}
                  disabled={!audio}
                  value={settings.audioEndSec}
                  onChange={(e) => updateEnd(Number(e.target.value))}
                  className="mt-2 w-full accent-emerald-600"
                />
              </label>

              <label className="rounded-xl border border-slate-200 bg-white p-3">
                <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                  <span>Volume Boost</span>
                  <span className="font-semibold text-slate-900">
                    {Math.round(settings.volume * 100)}%
                  </span>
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
                  className="mt-2 w-full accent-emerald-600"
                />
              </label>

              <label className="rounded-xl border border-slate-200 bg-white p-3">
                <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                  <span>Playback Speed</span>
                  <span className="font-semibold text-slate-900">
                    {settings.playbackSpeed.toFixed(2)}×
                  </span>
                </div>
                <input
                  type="range"
                  min={0.75}
                  max={1.5}
                  step={0.05}
                  value={settings.playbackSpeed}
                  onChange={(e) =>
                    onChange({
                      ...settings,
                      playbackSpeed: Number(e.target.value),
                    })
                  }
                  className="mt-2 w-full accent-emerald-600"
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="sticker-caption"
                    className="text-xs font-medium text-slate-700"
                  >
                    Caption Text
                  </label>
                  <div className="flex gap-1">
                    {(["top", "bottom"] as const).map((pos) => (
                      <button
                        key={pos}
                        type="button"
                        onClick={() =>
                          onChange({ ...settings, captionPosition: pos })
                        }
                        className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          settings.captionPosition === pos
                            ? "border-slate-900 bg-slate-900 text-white"
                            : "border-slate-200 bg-slate-50 text-slate-600"
                        }`}
                      >
                        {pos}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  id="sticker-caption"
                  type="text"
                  maxLength={28}
                  value={settings.caption}
                  onChange={(e) =>
                    onChange({ ...settings, caption: e.target.value })
                  }
                  placeholder="e.g. BRUH!! or WAIT WHAT"
                  className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none"
                />
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <span className="block text-xs font-medium text-slate-700">
                  512×512 Crop & Video Start ({settings.videoStartSec.toFixed(1)}s)
                </span>
                <div className="mt-2 grid grid-cols-2 gap-1.5">
                  {(["contain", "cover"] as CropMode[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onChange({ ...settings, cropMode: mode })}
                      className={`rounded-lg border py-1.5 text-xs font-medium capitalize ${
                        settings.cropMode === mode
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {mode === "contain" ? "Fit Whole" : "Fill Square"}
                    </button>
                  ))}
                </div>
                {visual?.kind === "video" && (
                  <input
                    type="range"
                    min={0}
                    max={Math.max(0, (visual.durationSec || 5) - 0.5)}
                    step={0.1}
                    value={settings.videoStartSec}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      onChange({
                        ...settings,
                        videoStartSec: v,
                        coverFrameSec: v,
                      });
                    }}
                    className="mt-2 w-full accent-emerald-600"
                  />
                )}
              </div>
            </div>

            <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <Info className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              {selectedDur > 5
                ? "MP4 & OGG support full 10s; some WhatsApp animated sticker builds limit video stickers to 5s."
                : "0.4–5s works across both photo-audio and animated sticker targets."}
            </p>
          </div>
        )}
      </div>

      {onBackStep && (
        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            onClick={onBackStep}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#17172D]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Sound
          </button>
          <span className="text-[11px] font-medium text-slate-400">
            Ready to build on the right →
          </span>
        </div>
      )}
    </div>
  );
}
