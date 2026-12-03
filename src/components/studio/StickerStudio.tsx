"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ClipboardPaste,
  Film,
  Loader2,
  Lock,
  Mic,
  Music,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import {
  AudioInput,
  BackgroundStyle,
  SoundPreset,
  StickerProjectSettings,
  VisualInput,
} from "@/types/sticker";
import { SoundStep } from "@/components/audio/SoundStep";
import { SynchronizedPreview } from "@/components/sticker-preview/SynchronizedPreview";
import { ExportDeliveryStep } from "@/components/export/ExportDeliveryStep";
import { VisualCropStage } from "@/components/studio/VisualCropStage";
import { ClipRangePanel } from "@/components/studio/ClipRangePanel";
import { QuickGuideBar } from "@/components/studio/QuickGuideBar";
import { DEFAULT_CROP_BOX } from "@/lib/canvas/crop";
import {
  ACCEPTED_STUDIO_MEDIA,
  filenameToStickerName,
  inspectStudioDroppedFile,
} from "@/lib/canvas/media-inspect";
import { MOTION_PRESETS } from "@/lib/canvas/motion";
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
  cropMode: "cover",
  cropBox: { ...DEFAULT_CROP_BOX },
  motionPreset: "none",
  caption: "",
  captionPosition: "bottom",
  coverFrameSec: 0,
  packName: "My Sound Stickers",
  publisher: "whatsappsoundstickers.com",
  emojis: ["🔊", "😄"],
};

const BACKGROUNDS: Array<{ id: BackgroundStyle; label: string; swatch: string }> = [
  { id: "transparent", label: "Transparent (WebP)", swatch: "studio-checkerboard" },
  { id: "cream", label: "Cream", swatch: "bg-[#FFF9EC]" },
  { id: "dark", label: "Navy", swatch: "bg-[#17172D]" },
  { id: "yellow", label: "Yellow", swatch: "bg-[#FFD43B]" },
  { id: "pink", label: "Pink", swatch: "bg-[#F45C9A]" },
  { id: "blue", label: "Blue", swatch: "bg-[#3155E8]" },
];

type InputMode = "upload" | "record" | "library";

interface StickerStudioProps {
  externalPreset?: SoundPreset | null;
}

export function StickerStudio({ externalPreset }: StickerStudioProps) {
  const { t } = useI18n();
  const [inputMode, setInputMode] = useState<InputMode>("upload");
  const [visual, setVisual] = useState<VisualInput | null>(null);
  const [audio, setAudio] = useState<AudioInput | null>(null);
  const [videoAudio, setVideoAudio] = useState<AudioInput | null>(null);
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);
  const [settings, setSettings] =
    useState<StickerProjectSettings>(DEFAULT_SETTINGS);
  const [emojiText, setEmojiText] = useState("🔊, 😄");
  const [dragging, setDragging] = useState(false);
  const [isReadingFile, setIsReadingFile] = useState(false);
  const [dropError, setDropError] = useState<string | null>(null);
  const [previewTimeSec, setPreviewTimeSec] = useState(0);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewControlRef = useRef<{ toggle: () => void } | null>(null);
  const visualUrlRef = useRef<string | null>(null);
  const videoAudioUrlRef = useRef<string | null>(null);

  useEffect(() => {
    const prev = visualUrlRef.current;
    if (prev && prev !== visual?.objectUrl) {
      URL.revokeObjectURL(prev);
    }
    visualUrlRef.current = visual?.objectUrl ?? null;
  }, [visual]);

  useEffect(() => {
    const prev = videoAudioUrlRef.current;
    if (
      prev &&
      prev !== videoAudio?.objectUrl &&
      prev !== audio?.objectUrl
    ) {
      URL.revokeObjectURL(prev);
    }
    videoAudioUrlRef.current = videoAudio?.objectUrl ?? null;
  }, [videoAudio, audio]);

  useEffect(() => {
    return () => {
      if (visualUrlRef.current) URL.revokeObjectURL(visualUrlRef.current);
      if (videoAudioUrlRef.current) {
        URL.revokeObjectURL(videoAudioUrlRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const syncSoundsHash = () => {
      if (window.location.hash === "#sounds") {
        setInputMode("library");
      }
    };
    const handleHashLinkClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest?.("a[href]");
      const href = anchor?.getAttribute("href");
      if (href === "#sounds" || href === "/#sounds") {
        setInputMode("library");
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

  const applySoundAudio = useCallback(
    (nextAudio: AudioInput, presetId?: string | null) => {
      setAudio(nextAudio);
      setSelectedPresetId(presetId ?? null);
      const maxEnd = Math.min(10, Math.max(0.4, nextAudio.durationSec));
      setSettings((prev) => ({
        ...prev,
        audioStartSec: 0,
        audioEndSec: Number(maxEnd.toFixed(1)),
      }));
    },
    []
  );

  const applyVisualSelection = useCallback(
    (
      nextVisual: VisualInput | null,
      extractedVideoAudio: AudioInput | null = null
    ) => {
      setVideoAudio(extractedVideoAudio);
      setVisual(nextVisual);

      if (nextVisual) {
        setSettings((prev) => ({
          ...prev,
          cropMode: nextVisual.kind === "video" ? "cover" : prev.cropMode,
          cropBox: { ...DEFAULT_CROP_BOX },
          videoStartSec: 0,
          coverFrameSec: 0,
          packName:
            prev.packName === DEFAULT_SETTINGS.packName
              ? filenameToStickerName(nextVisual.name)
              : prev.packName,
        }));
      }

      if (extractedVideoAudio) {
        if (!audio || audio.source === "video") {
          applySoundAudio(extractedVideoAudio, null);
        }
        return;
      }

      if (
        (!nextVisual || nextVisual.kind !== "video") &&
        audio?.source === "video"
      ) {
        setAudio(null);
      }
    },
    [audio, applySoundAudio]
  );

  const handleDroppedOrChosenFile = useCallback(
    async (file: File) => {
      setDropError(null);
      setIsReadingFile(true);
      try {
        const res = await inspectStudioDroppedFile(file);
        if (res.type === "audio" && res.audio) {
          applySoundAudio(res.audio, null);
        } else if (res.visual) {
          applyVisualSelection(res.visual, res.extractedVideoAudio || null);
        }
      } catch (err) {
        setDropError(
          err instanceof Error ? err.message : "Could not read selected file."
        );
      } finally {
        setIsReadingFile(false);
      }
    },
    [applySoundAudio, applyVisualSelection]
  );

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.kind === "file") {
          const f = item.getAsFile();
          if (
            f &&
            (f.type.startsWith("image/") || f.type.startsWith("video/"))
          ) {
            e.preventDefault();
            void handleDroppedOrChosenFile(f);
            break;
          }
        }
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [handleDroppedOrChosenFile]);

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
  }, [externalPreset, applySoundAudio]);

  const handleResetAll = () => {
    setVisual(null);
    setAudio(null);
    setVideoAudio(null);
    setSelectedPresetId(null);
    setSettings(DEFAULT_SETTINGS);
    setEmojiText("🔊, 😄");
    setDropError(null);
    setInputMode("upload");
  };

  const handleEmojiChange = (val: string) => {
    setEmojiText(val);
    const tokens = val
      .split(/[\s,]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 4);
    setSettings((prev) => ({
      ...prev,
      emojis: tokens.length > 0 ? tokens : ["🔊"],
    }));
  };

  const hasAnyMedia = Boolean(visual || audio);

  return (
    <section
      id="studio"
      className="mx-auto max-w-5xl scroll-mt-20 px-4 py-8 sm:px-6 sm:py-10"
    >
      {/* Header & No-Login Badge */}
      <div className="mb-5 text-center sm:mb-6">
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
        <p className="mx-auto mt-2 max-w-xl text-sm font-medium text-[#17172D]/75 sm:text-base">
          {t.studioSubtitle}
        </p>
      </div>

      {/* Compact Device Quick Guide Bar */}
      <QuickGuideBar />

      {/* Main Single-View Unified Studio Card */}
      <div className="studio-panel overflow-hidden p-3.5 sm:p-5">
        <span id="sounds" className="scroll-mt-24 block" />

        {/* Zero WhatsApp Login Highlight Strip */}
        <div className="mb-4 flex min-w-0 items-start gap-2.5 rounded-2xl border border-[#17172D]/15 bg-[#FFD43B]/25 px-3 py-2 text-[#17172D] sm:items-center sm:px-4">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#A8E6C2] text-[#075E54] ring-1 ring-[#17172D]/15 sm:mt-0">
            <ShieldCheck className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0 flex-1 text-xs leading-snug">
            <strong className="font-extrabold text-[#17172D]">
              {t.noLoginBannerTitle}
            </strong>{" "}
            <span className="font-medium text-[#17172D]/75">
              {t.noLoginBannerDesc}
            </span>
          </div>
        </div>

        {/* Top Input Action Row (matching reference simplicity in brand palette) */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
          <div
            role="tablist"
            aria-label="Studio input source"
            className="flex flex-wrap items-center gap-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={inputMode === "upload"}
              onClick={() => setInputMode("upload")}
              className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-2 text-xs font-extrabold transition-all sm:text-sm ${
                inputMode === "upload"
                  ? "border-[#17172D] bg-[#3155E8] text-white shadow-[2px_2px_0px_#17172D]"
                  : "border-[#17172D]/15 bg-[#FFF9EC] text-[#17172D] hover:bg-white"
              }`}
            >
              <UploadCloud className="h-4 w-4 shrink-0" />
              <span>Upload a file</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={inputMode === "record"}
              onClick={() => setInputMode("record")}
              className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-2 text-xs font-extrabold transition-all sm:text-sm ${
                inputMode === "record"
                  ? "border-[#17172D] bg-[#F45C9A] text-white shadow-[2px_2px_0px_#17172D]"
                  : "border-[#17172D]/15 bg-[#FFF9EC] text-[#17172D] hover:bg-white"
              }`}
            >
              <Mic className="h-4 w-4 shrink-0" />
              <span>Record voice</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={inputMode === "library"}
              onClick={() => setInputMode("library")}
              className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-2 text-xs font-extrabold transition-all sm:text-sm ${
                inputMode === "library"
                  ? "border-[#17172D] bg-[#FFD43B] text-[#17172D] shadow-[2px_2px_0px_#17172D]"
                  : "border-[#17172D]/15 bg-[#FFF9EC] text-[#17172D] hover:bg-white"
              }`}
            >
              <Music className="h-4 w-4 shrink-0" />
              <span>Soundboard SFX</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {hasAnyMedia && (
              <button
                type="button"
                onClick={handleResetAll}
                className="inline-flex items-center gap-1 rounded-xl border border-[#17172D]/15 bg-white px-3 py-1.5 text-xs font-bold text-[#17172D]/75 transition-colors hover:bg-rose-50 hover:text-rose-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Hidden Shared File Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED_STUDIO_MEDIA}
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleDroppedOrChosenFile(f);
            e.target.value = "";
          }}
        />

        {/* Upload Dropzone (Full when empty, Compact bar once media loaded) */}
        {inputMode === "upload" && (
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
              if (dropped) void handleDroppedOrChosenFile(dropped);
            }}
            onClick={() => !isReadingFile && fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={`cursor-pointer rounded-2xl border-2 border-dashed transition-all ${
              dragging
                ? "border-[#3155E8] bg-[#EEF2FF]"
                : "border-[#17172D]/20 bg-[#FFF9EC]/75 hover:border-[#3155E8]/55 hover:bg-[#FFF9EC]"
            } ${
              hasAnyMedia
                ? "flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                : "flex flex-col items-center justify-center px-5 py-10 text-center"
            }`}
          >
            {hasAnyMedia ? (
              <>
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FFD43B] text-[#17172D] ring-1 ring-[#17172D]/15">
                    {isReadingFile ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <UploadCloud className="h-4 w-4" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold text-[#17172D] sm:text-sm">
                      {visual
                        ? `Visual: ${visual.name}`
                        : audio
                          ? `Audio: ${audio.name}`
                          : "Drop another file"}
                    </p>
                    <p className="text-[11px] font-medium text-[#17172D]/65">
                      Click or drop image, GIF, video, or audio here to swap • Ctrl+V
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-xl border border-[#17172D]/20 bg-white px-3 py-1.5 text-xs font-extrabold text-[#3155E8]">
                  Replace file
                </span>
              </>
            ) : (
              <>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#17172D] bg-[#FFD43B] text-[#17172D] shadow-[3px_3px_0px_#17172D]">
                  {isReadingFile ? (
                    <Loader2 className="h-6 w-6 animate-spin" />
                  ) : (
                    <UploadCloud className="h-6 w-6" />
                  )}
                </div>
                <p className="mt-3.5 font-[var(--font-display)] text-base font-extrabold text-[#17172D] sm:text-lg">
                  Choose a photo, GIF, video, or audio file
                </p>
                <p className="mt-1 max-w-md text-xs text-[#17172D]/70">
                  Supports PNG, JPG, WebP, GIF, MP4, MOV, WebM, MP3, WAV, M4A • Stays 100% private in your browser
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#3155E8] px-4 py-2 text-xs font-extrabold text-white shadow-xs">
                    <Sparkles className="h-3.5 w-3.5" />
                    Browse Files
                  </span>
                  <span className="hidden items-center gap-1 rounded-xl border border-[#17172D]/15 bg-white px-3 py-2 text-xs font-semibold text-[#17172D]/70 sm:inline-flex">
                    <ClipboardPaste className="h-3.5 w-3.5 text-[#3155E8]" />
                    Paste Ctrl+V / ⌘V
                  </span>
                </div>
              </>
            )}
          </div>
        )}

        {/* Inline Soundboard / Recorder Panel */}
        {(inputMode === "library" || inputMode === "record") && (
          <div className="rounded-2xl border-2 border-[#17172D]/15 bg-white p-3.5 sm:p-4">
            <SoundStep
              hideHeadingAndTabs
              forcedTab={inputMode}
              selectedAudio={audio}
              selectedPresetId={selectedPresetId}
              videoAudio={videoAudio}
              onSelectAudio={(nextAudio, presetId) =>
                applySoundAudio(nextAudio, presetId)
              }
            />
          </div>
        )}

        {dropError && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <span>{dropError}</span>
          </div>
        )}

        {/* 2-Column Workspace Grid (shown cleanly when visual OR audio is loaded) */}
        {hasAnyMedia && (
          <div className="mt-4 grid min-w-0 items-start gap-5 lg:grid-cols-12">
            {/* LEFT COLUMN: Interactive Square Cropper + Clip Range & Sound */}
            <div className="min-w-0 space-y-4 lg:col-span-7">
              {visual ? (
                <VisualCropStage
                  visual={visual}
                  settings={settings}
                  onChange={setSettings}
                />
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#17172D]/25 bg-[#FFF9EC] p-8 text-center hover:border-[#3155E8]"
                >
                  <UploadCloud className="h-8 w-8 text-[#3155E8]" />
                  <p className="mt-2 font-[var(--font-display)] text-sm font-extrabold text-[#17172D]">
                    Now add a photo, GIF, or video for this sound
                  </p>
                  <p className="mt-1 text-xs text-[#17172D]/65">
                    Click to browse or paste an image with Ctrl+V
                  </p>
                </div>
              )}

              {/* Compact Photo Motion + Background Bar (when visual is static image or Fit Whole) */}
              {visual && (visual.kind === "image" || settings.cropMode === "contain") && (
                <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[#17172D]/12 bg-[#FFF9EC]/75 px-3.5 py-2.5">
                  {visual.kind === "image" && (
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="mr-1 text-[11px] font-extrabold uppercase tracking-wide text-[#17172D]/60">
                        Motion:
                      </span>
                      {MOTION_PRESETS.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() =>
                            setSettings({ ...settings, motionPreset: m.id })
                          }
                          className={`rounded-lg border px-2 py-1 text-[11px] transition-colors ${
                            settings.motionPreset === m.id
                              ? "border-[#17172D] bg-[#A8E6C2] font-bold text-[#17172D]"
                              : "border-[#17172D]/12 bg-white font-medium text-[#17172D]/80 hover:bg-slate-50"
                          }`}
                        >
                          <span aria-hidden="true">{m.emoji} </span>
                          {m.label}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-extrabold uppercase tracking-wide text-[#17172D]/60">
                      Bg:
                    </span>
                    {BACKGROUNDS.map((bg) => (
                      <button
                        key={bg.id}
                        type="button"
                        title={bg.label}
                        aria-label={`Background ${bg.label}`}
                        onClick={() =>
                          setSettings({ ...settings, background: bg.id })
                        }
                        className={`h-5 w-5 rounded-full border border-[#17172D]/25 transition-transform ${bg.swatch} ${
                          settings.background === bg.id
                            ? "ring-2 ring-[#3155E8] ring-offset-2"
                            : "hover:scale-105"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Restore video's original sound pill if user picked a different sound */}
              {videoAudio && audio?.source !== "video" && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#17172D]/15 bg-[#A8E6C2]/35 px-3 py-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-bold text-[#17172D]">
                    <Film className="h-3.5 w-3.5 text-[#075E54]" />
                    Original video audio detected ({videoAudio.durationSec.toFixed(1)}s)
                  </span>
                  <button
                    type="button"
                    onClick={() => applySoundAudio(videoAudio, null)}
                    className="rounded-lg border border-[#17172D] bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#17172D] hover:bg-[#FFD43B]/40"
                  >
                    Use Video Audio
                  </button>
                </div>
              )}

              {/* Clip Range & Audio Waveform Controls */}
              <ClipRangePanel
                visual={visual}
                audio={audio}
                settings={settings}
                previewTimeSec={previewTimeSec}
                isPlayingPreview={isPlayingPreview}
                onTogglePreview={() => previewControlRef.current?.toggle()}
                onChange={setSettings}
                onOpenSoundDrawer={() =>
                  setInputMode((m) => (m === "library" ? "upload" : "library"))
                }
              />
            </div>

            {/* RIGHT COLUMN: Live 512x512 Preview + Caption + Sticker Name + Export */}
            <div className="min-w-0 space-y-4 lg:col-span-5">
              {/* Preview + Meme Caption Card */}
              <div className="min-w-0 space-y-3 rounded-2xl border-2 border-[#17172D]/15 bg-[#FFF9EC]/80 p-3.5 sm:p-4">
                <SynchronizedPreview
                  embedded
                  visual={visual}
                  audio={audio}
                  settings={settings}
                  onTimeUpdate={setPreviewTimeSec}
                  onPlayStateChange={setIsPlayingPreview}
                  previewControlRef={previewControlRef}
                />

                {/* Inline Meme Caption Input */}
                <div className="space-y-1.5 border-t border-[#17172D]/10 pt-2.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="studio-meme-caption"
                      className="text-xs font-extrabold text-[#17172D]"
                    >
                      Meme caption (optional)
                    </label>
                    <div className="flex gap-1">
                      {(["top", "bottom"] as const).map((pos) => (
                        <button
                          key={pos}
                          type="button"
                          onClick={() =>
                            setSettings({ ...settings, captionPosition: pos })
                          }
                          className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase ${
                            settings.captionPosition === pos
                              ? "border-[#17172D] bg-[#17172D] text-white"
                              : "border-[#17172D]/15 bg-white text-[#17172D]/70"
                          }`}
                        >
                          {pos}
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    id="studio-meme-caption"
                    type="text"
                    maxLength={28}
                    value={settings.caption}
                    onChange={(e) =>
                      setSettings({ ...settings, caption: e.target.value })
                    }
                    placeholder="e.g. WAIT WHAT?!"
                    className="w-full rounded-xl border border-[#17172D]/20 bg-white px-3 py-2 text-xs font-semibold text-[#17172D] placeholder:text-[#17172D]/40 focus:border-[#3155E8] focus:outline-none"
                  />
                </div>
              </div>

              {/* Sticker Metadata + Export Card */}
              <div className="min-w-0 space-y-3 rounded-2xl border-2 border-[#17172D]/15 bg-[#FFF9EC]/80 p-3.5 sm:p-4">
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-xs font-extrabold text-[#17172D]">
                      Sticker name
                    </span>
                    <input
                      type="text"
                      maxLength={60}
                      value={settings.packName}
                      onChange={(e) =>
                        setSettings({ ...settings, packName: e.target.value })
                      }
                      placeholder="My Sound Sticker"
                      className="mt-1 w-full rounded-xl border border-[#17172D]/20 bg-white px-3 py-2 text-xs font-semibold text-[#17172D] focus:border-[#3155E8] focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-extrabold text-[#17172D]">
                      Emojis (EXIF tags)
                    </span>
                    <input
                      type="text"
                      maxLength={24}
                      value={emojiText}
                      onChange={(e) => handleEmojiChange(e.target.value)}
                      placeholder="🔊, 😄"
                      className="mt-1 w-full rounded-xl border border-[#17172D]/20 bg-white px-3 py-2 text-xs font-semibold text-[#17172D] focus:border-[#3155E8] focus:outline-none"
                    />
                  </label>
                </div>

                <ExportDeliveryStep
                  embedded
                  visual={visual}
                  audio={audio}
                  settings={settings}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
