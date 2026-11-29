"use client";

import React, { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import {
  AudioInput,
  SampleTemplate,
  SoundPreset,
  StickerProjectSettings,
  VisualInput,
} from "@/types/sticker";
import { MediaUploadStep } from "@/components/upload/MediaUploadStep";
import { SoundStep } from "@/components/audio/SoundStep";
import { FineTuneStep } from "@/components/studio/FineTuneStep";
import { SynchronizedPreview } from "@/components/sticker-preview/SynchronizedPreview";
import { ExportDeliveryStep } from "@/components/export/ExportDeliveryStep";
import { SOUND_LIBRARY } from "@/lib/audio/sound-library";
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

export function StickerStudio({ externalPreset }: StickerStudioProps) {
  const { t } = useI18n();
  const [visual, setVisual] = useState<VisualInput | null>(null);
  const [audio, setAudio] = useState<AudioInput | null>(null);
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);
  const [settings, setSettings] =
    useState<StickerProjectSettings>(DEFAULT_SETTINGS);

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

  const handleSamplePreset = async (sample: SampleTemplate) => {
    const preset = SOUND_LIBRARY.find((s) => s.id === sample.defaultSoundId);
    setSettings((prev) => ({
      ...prev,
      caption: sample.defaultCaption,
      motionPreset: prev.motionPreset === "none" ? "bounce" : prev.motionPreset,
    }));
    if (preset && !audio) {
      try {
        const { blob, buffer, peaks } = await synthesizePresetWav(
          preset.synthRecipe,
          preset.durationSec
        );
        applySoundAudio(
          {
            id: `sample-snd-${preset.id}`,
            name: `${preset.emoji} ${preset.name}`,
            source: "library",
            mimeType: "audio/wav",
            file: new File([blob], `${preset.id}.wav`, { type: "audio/wav" }),
            objectUrl: URL.createObjectURL(blob),
            durationSec: Number(buffer.duration.toFixed(2)),
            peaks,
          },
          preset.id
        );
      } catch {
        // Non-blocking
      }
    }
  };

  return (
    <section id="studio" className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-7 text-center">
        <span className="sketch-badge gap-1.5 bg-[#A8E6C2] px-3.5 py-1 text-xs font-extrabold text-[#17172D]">
          <Lock className="h-3.5 w-3.5" />
          {t.studioBadge}
        </span>
        <h2 className="mt-4 font-[var(--font-display)] text-3xl font-extrabold tracking-tight text-[#17172D] sm:text-5xl">
          <span className="pink-highlight">{t.studioTitleHighlight}</span>{" "}
          {t.studioTitleRest}
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm font-medium text-[#17172D]/80 sm:text-base">
          {t.studioSubtitle}
        </p>
      </div>

      {/* Unified Sketchbook Pad (Left) + Live Preview & Export (Right) */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="sketch-card space-y-6 bg-white p-4 sm:p-6">
            <MediaUploadStep
              visual={visual}
              onSelectVisual={setVisual}
              onSelectSamplePreset={(s) => void handleSamplePreset(s)}
            />

            <hr className="border-t-2 border-dashed border-[#17172D]/20" />

            <SoundStep
              selectedAudio={audio}
              selectedPresetId={selectedPresetId}
              onSelectAudio={applySoundAudio}
            />

            <hr className="border-t-2 border-dashed border-[#17172D]/20" />

            <FineTuneStep
              visual={visual}
              audio={audio}
              settings={settings}
              onChange={setSettings}
            />
          </div>
        </div>

        <div className="space-y-5 lg:col-span-5">
          <div className="lg:sticky lg:top-20 lg:space-y-5">
            <SynchronizedPreview
              visual={visual}
              audio={audio}
              settings={settings}
            />
            <ExportDeliveryStep
              visual={visual}
              audio={audio}
              settings={settings}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
