"use client";

import React, { useEffect, useState } from "react";
import { Check, Lock, ShieldCheck } from "lucide-react";
import {
  AudioInput,
  SoundPreset,
  StickerProjectSettings,
  VisualInput,
} from "@/types/sticker";
import { MediaUploadStep } from "@/components/upload/MediaUploadStep";
import { SoundStep } from "@/components/audio/SoundStep";
import { FineTuneStep } from "@/components/studio/FineTuneStep";
import { SynchronizedPreview } from "@/components/sticker-preview/SynchronizedPreview";
import { ExportDeliveryStep } from "@/components/export/ExportDeliveryStep";
import { synthesizePresetWav } from "@/lib/audio/synth-engine";
import { useI18n } from "@/lib/i18n/I18nProvider";

const DEFAULT_SETTINGS: StickerProjectSettings = {
  audioStartSec: 0,
  audioEndSec: 5,
  videoStartSec: 0,
  volume: 1,
  playbackSpeed: 1,
  voiceEffect: "normal",
  background: "transparent",
  cropMode: "contain",
  motionPreset: "none",
  caption: "",
  captionPosition: "bottom",
  coverFrameSec: 0,
  packName: "My Sound Stickers",
  publisher: "whatsappsoundstickers.com",
  emojis: ["🔊", "😄"],
};

interface StickerStudioProps {
  externalPreset?: SoundPreset | null;
}

type StudioStep = "visual" | "sound" | "polish";

export function StickerStudio({ externalPreset }: StickerStudioProps) {
  const { t } = useI18n();
  const [activeStep, setActiveStep] = useState<StudioStep>("visual");
  const [visual, setVisual] = useState<VisualInput | null>(null);
  const [audio, setAudio] = useState<AudioInput | null>(null);
  const [videoAudio, setVideoAudio] = useState<AudioInput | null>(null);
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);
  const [settings, setSettings] =
    useState<StickerProjectSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    const syncSoundsHash = () => {
      if (window.location.hash === "#sounds") {
        setActiveStep("sound");
      }
    };
    const handleHashLinkClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest?.("a[href]");
      const href = anchor?.getAttribute("href");
      if (href === "#sounds" || href === "/#sounds") {
        setActiveStep("sound");
      }
    };
    syncSoundsHash();
    window.addEventListener("hashchange", syncSoundsHash);
    document.addEventListener("click", handleHashLinkClick);
    return () => {
      window.removeEventListener("hashchange", syncSoundsHash);
      document.removeEventListener("click", handleHashLinkClick);
    };
  }, []);

  const applySoundAudio = (nextAudio: AudioInput, presetId?: string | null) => {
    setAudio(nextAudio);
    setSelectedPresetId(presetId ?? null);
    const maxEnd = Math.min(10, Math.max(0.4, nextAudio.durationSec));
    setSettings((prev) => ({
      ...prev,
      audioStartSec: 0,
      audioEndSec: Number(maxEnd.toFixed(2)),
    }));
  };

  const handleSelectVisual = (
    nextVisual: VisualInput | null,
    extractedVideoAudio: AudioInput | null = null
  ) => {
    if (videoAudio && videoAudio.objectUrl !== audio?.objectUrl) {
      URL.revokeObjectURL(videoAudio.objectUrl);
    }
    setVisual(nextVisual);
    setVideoAudio(extractedVideoAudio);

    if (extractedVideoAudio) {
      if (!audio || audio.source === "video") {
        applySoundAudio(extractedVideoAudio, null);
        setSettings((prev) => ({
          ...prev,
          videoStartSec: 0,
          coverFrameSec: 0,
        }));
      }
      return;
    }

    if ((!nextVisual || nextVisual.kind !== "video" || !extractedVideoAudio) && audio?.source === "video") {
      setAudio(null);
    }
  };

  useEffect(() => {
    if (!externalPreset) return;
    let active = true;
    void (async () => {
      try {
        const { blob, buffer, peaks } = await synthesizePresetWav(
          externalPreset.synthRecipe,
          externalPreset.durationSec
        );
        if (!active) return;
        const url = URL.createObjectURL(blob);
        applySoundAudio(
          {
            id: `ext-${externalPreset.id}-${Date.now()}`,
            name: `${externalPreset.emoji} ${externalPreset.name}`,
            source: "library",
            mimeType: "audio/wav",
            file: new File([blob], `${externalPreset.id}.wav`, {
              type: "audio/wav",
            }),
            objectUrl: url,
            durationSec: Number(buffer.duration.toFixed(2)),
            peaks,
          },
          externalPreset.id
        );
      } catch {
        // Ignore synth error
      }
    })();
    return () => {
      active = false;
    };
  }, [externalPreset]);

  const steps: Array<{
    id: StudioStep;
    num: string;
    label: string;
    hint: string;
    done: boolean;
    badgeClass: string;
  }> = [
    {
      id: "visual",
      num: "1",
      label: "Visual",
      hint: visual ? visual.kind.toUpperCase() : "Photo / GIF",
      done: Boolean(visual),
      badgeClass: "bg-[#FFD43B] text-[#17172D]",
    },
    {
      id: "sound",
      num: "2",
      label: "Sound",
      hint: audio
        ? audio.source === "video"
          ? "From video"
          : "Added"
        : "SFX / Mic",
      done: Boolean(audio),
      badgeClass: "bg-[#F45C9A] text-white",
    },
    {
      id: "polish",
      num: "3",
      label: "Style",
      hint: `${(settings.audioEndSec - settings.audioStartSec).toFixed(1)}s clip`,
      done: Boolean(visual && audio),
      badgeClass: "bg-[#A8E6C2] text-[#17172D]",
    },
  ];

  return (
    <section
      id="studio"
      className="mx-auto max-w-5xl scroll-mt-24 px-3 py-8 sm:px-6 sm:py-10"
    >
      <div className="mb-6 text-center sm:mb-7">
        <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#17172D]/15 bg-[#A8E6C2]/55 px-3 py-1 text-[11px] font-bold text-[#17172D] sm:px-3.5 sm:text-xs">
          <Lock className="h-3.5 w-3.5 shrink-0 text-[#075E54]" />
          <span>{t.studioBadge}</span>
        </span>
        <h2 className="mt-3 font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[#17172D] sm:text-4xl">
          <span className="inline-block rounded-xl bg-[#FFD43B] px-2.5 py-0.5 text-[#17172D] ring-1 ring-[#17172D]/15">
            {t.studioTitleHighlight}
          </span>{" "}
          {t.studioTitleRest}
        </h2>
        <p className="mx-auto mt-2.5 max-w-xl text-sm font-medium text-[#17172D]/75 sm:text-base">
          {t.studioSubtitle}
        </p>
      </div>

      {/* Unified Creative Workshop: 3-Step Focus Deck + Live Sticker Stage */}
      <div className="studio-panel overflow-hidden p-3 sm:p-5">
        <div className="mb-4 flex min-w-0 items-start gap-2.5 rounded-2xl border border-[#17172D]/15 bg-[#FFD43B]/25 px-3 py-2.5 text-[#17172D] sm:items-center sm:px-4">
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#A8E6C2] text-[#075E54] ring-1 ring-[#17172D]/15 sm:mt-0">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1 text-xs leading-snug sm:text-sm">
            <strong className="font-extrabold text-[#17172D]">
              {t.noLoginBannerTitle}
            </strong>{" "}
            <span className="font-medium text-[#17172D]/75">
              {t.noLoginBannerDesc}
            </span>
          </div>
        </div>

        <div className="grid min-w-0 items-start gap-5 lg:grid-cols-12">
          {/* Left: Guided 3-Step Creative Deck */}
          <div className="min-w-0 space-y-4 lg:col-span-7">
            <span id="sounds" className="scroll-mt-28 block" />

            {/* Brand-Matched 3-Pill Step Switcher */}
            <div
              role="tablist"
              aria-label="Sticker studio steps"
              className="grid min-w-0 grid-cols-3 gap-1 rounded-2xl border border-[#17172D]/10 bg-[#FFF9EC] p-1 sm:gap-1.5 sm:p-1.5"
            >
              {steps.map((step) => {
                const isActive = activeStep === step.id;
                return (
                  <button
                    key={step.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveStep(step.id)}
                    className={`flex min-w-0 items-center gap-1.5 rounded-xl px-2 py-2 text-left transition-all sm:gap-2 sm:px-3.5 ${
                      isActive
                        ? "bg-white text-[#17172D] shadow-sm ring-1 ring-[#17172D]/12"
                        : "text-[#17172D]/70 hover:bg-white/65 hover:text-[#17172D]"
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold transition-colors sm:h-6 sm:w-6 sm:text-xs ${
                        step.done
                          ? "bg-[#A8E6C2] text-[#075E54] ring-1 ring-[#17172D]/15"
                          : step.badgeClass
                      }`}
                    >
                      {step.done ? (
                        <Check className="h-3 w-3 stroke-[2.5] sm:h-3.5 sm:w-3.5" />
                      ) : (
                        step.num
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-extrabold sm:text-sm">
                        {step.label}
                      </span>
                      <span className="hidden truncate text-[11px] font-medium text-[#17172D]/55 sm:block">
                        {step.hint}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Step View (only one visible at a time to stay ultra-clean) */}
            <div className="min-w-0 pt-0.5">
              <div className={activeStep === "visual" ? "block" : "hidden"}>
                <MediaUploadStep
                  visual={visual}
                  onSelectVisual={handleSelectVisual}
                  videoAudioDetected={Boolean(videoAudio)}
                  audioReady={Boolean(audio)}
                  onNextStep={() => setActiveStep("sound")}
                  onJumpToStyle={() => setActiveStep("polish")}
                />
              </div>

              <div className={activeStep === "sound" ? "block" : "hidden"}>
                <SoundStep
                  selectedAudio={audio}
                  selectedPresetId={selectedPresetId}
                  videoAudio={videoAudio}
                  onSelectAudio={applySoundAudio}
                  onBackStep={() => setActiveStep("visual")}
                  onNextStep={() => setActiveStep("polish")}
                />
              </div>

              <div className={activeStep === "polish" ? "block" : "hidden"}>
                <FineTuneStep
                  visual={visual}
                  audio={audio}
                  settings={settings}
                  onChange={setSettings}
                  onBackStep={() => setActiveStep("sound")}
                />
              </div>
            </div>
          </div>

          {/* Right: Live Sticker Stage & Export Booth */}
          <div className="min-w-0 lg:col-span-5 lg:sticky lg:top-24">
            <div className="min-w-0 space-y-4 rounded-2xl border border-[#17172D]/10 bg-[#FFF9EC]/75 p-3.5 sm:p-5">
              {/* Interactive quick-jump status bar */}
              <div className="flex min-w-0 flex-wrap items-center gap-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setActiveStep("visual")}
                  className={`inline-flex min-w-0 flex-1 items-center gap-1.5 rounded-full border px-2.5 py-1 font-semibold transition-colors sm:flex-initial sm:max-w-[48%] ${
                    visual
                      ? "border-[#17172D]/15 bg-white text-[#17172D] hover:border-[#3155E8]/40"
                      : "border-[#17172D]/10 bg-white/75 text-[#17172D]/60 hover:bg-white"
                  }`}
                >
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${
                      visual ? "bg-[#075E54]" : "bg-[#FFD43B]"
                    }`}
                  />
                  <span className="truncate">
                    {visual ? visual.name : "1. Add visual"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStep("sound")}
                  className={`inline-flex min-w-0 flex-1 items-center gap-1.5 rounded-full border px-2.5 py-1 font-semibold transition-colors sm:flex-initial sm:max-w-[48%] ${
                    audio
                      ? "border-[#17172D]/15 bg-white text-[#17172D] hover:border-[#3155E8]/40"
                      : "border-[#17172D]/10 bg-white/75 text-[#17172D]/60 hover:bg-white"
                  }`}
                >
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${
                      audio ? "bg-[#F45C9A]" : "bg-[#F45C9A]/45"
                    }`}
                  />
                  <span className="truncate">
                    {audio ? audio.name : "2. Add sound"}
                  </span>
                </button>
              </div>

              <SynchronizedPreview
                embedded
                visual={visual}
                audio={audio}
                settings={settings}
              />

              <div className="border-t border-[#17172D]/10 pt-4">
                <ExportDeliveryStep
                  embedded
                  visual={visual}
                  audio={audio}
                  settings={settings}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
