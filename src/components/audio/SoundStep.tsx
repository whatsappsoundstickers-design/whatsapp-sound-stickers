"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  FileAudio,
  Film,
  Mic,
  Music,
  Pause,
  Play,
  Search,
  Square,
  Upload,
  Volume2,
} from "lucide-react";
import { AudioInput, SoundCategory, SoundPreset } from "@/types/sticker";
import {
  SOUND_CATEGORIES,
  filterSoundLibrary,
} from "@/lib/audio/sound-library";
import { synthesizePresetWav } from "@/lib/audio/synth-engine";
import {
  checkBrowserAudioCapabilities,
  decodeAudioBlob,
} from "@/lib/audio/effects";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface SoundStepProps {
  selectedAudio: AudioInput | null;
  selectedPresetId: string | null;
  videoAudio?: AudioInput | null;
  onSelectAudio: (audio: AudioInput, presetId?: string | null) => void;
  forcedTab?: SoundTab;
  hideHeadingAndTabs?: boolean;
  onBackStep?: () => void;
  onNextStep?: () => void;
}

type SoundTab = "library" | "upload" | "record";

export function SoundStep({
  selectedAudio,
  selectedPresetId,
  videoAudio = null,
  onSelectAudio,
  forcedTab,
  hideHeadingAndTabs = false,
  onBackStep,
  onNextStep,
}: SoundStepProps) {
  const { t } = useI18n();
  const [internalTab, setInternalTab] = useState<SoundTab>("library");
  const tab = forcedTab ?? internalTab;
  const [category, setCategory] = useState<SoundCategory | "All">("All");
  const [query, setQuery] = useState("");
  const [previewingId, setPreviewingId] = useState<string | null>(null);
  const [loadingPresetId, setLoadingPresetId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [micLevel, setMicLevel] = useState(0);

  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  const filteredPresets = filterSoundLibrary(category, query);

  useEffect(() => {
    return () => {
      previewAudioRef.current?.pause();
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      mediaStreamRef.current?.getTracks().forEach((tr) => tr.stop());
    };
  }, []);

  const stopPreview = () => {
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      previewAudioRef.current.currentTime = 0;
    }
    setPreviewingId(null);
  };

  /** Single friendly tap: previews the sound AND selects it for the sticker immediately */
  const handleTapPresetPill = async (preset: SoundPreset) => {
    setError(null);
    if (previewingId === preset.id) {
      stopPreview();
      return;
    }

    stopPreview();
    setLoadingPresetId(preset.id);
    try {
      const { blob, buffer, peaks } = await synthesizePresetWav(
        preset.synthRecipe,
        preset.durationSec
      );
      const url = URL.createObjectURL(blob);
      onSelectAudio(
        {
          id: `snd-${preset.id}`,
          name: `${preset.emoji} ${preset.name}`,
          source: "library",
          mimeType: "audio/wav",
          file: new File([blob], `${preset.id}.wav`, { type: "audio/wav" }),
          objectUrl: url,
          durationSec: Number(buffer.duration.toFixed(2)),
          peaks,
        },
        preset.id
      );

      const audio = new Audio(url);
      previewAudioRef.current = audio;
      setPreviewingId(preset.id);
      audio.onended = () => setPreviewingId(null);
      await audio.play().catch(() => setPreviewingId(null));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load this sound."
      );
      setPreviewingId(null);
    } finally {
      setLoadingPresetId(null);
    }
  };

  const handleAudioUpload = async (file: File) => {
    setError(null);
    const caps = checkBrowserAudioCapabilities();
    if (!caps.webAudio) {
      setError("Web Audio API is unavailable in this browser.");
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setError("Audio file exceeds 25 MB limit.");
      return;
    }
    try {
      const { durationSec, peaks } = await decodeAudioBlob(file);
      const objectUrl = URL.createObjectURL(file);
      onSelectAudio(
        {
          id: `upl-${Date.now()}`,
          name: file.name,
          source: "upload",
          mimeType: file.type || "audio/mpeg",
          file,
          objectUrl,
          durationSec,
          peaks,
        },
        null
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unsupported audio codec. Try MP3, WAV, M4A, or OGG."
      );
    }
  };

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
    setMicLevel(0);
  };

  const startRecording = async () => {
    setError(null);
    const caps = checkBrowserAudioCapabilities();
    if (!caps.mediaRecorder || !navigator.mediaDevices?.getUserMedia) {
      setError(
        "Microphone recording requires HTTPS and a browser supporting MediaRecorder."
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const mimeType = caps.recorderMimeTypes[0] || "";
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const updateLevel = () => {
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
        setMicLevel(Math.min(1, (sum / dataArray.length / 255) * 2.4));
        rafRef.current = window.requestAnimationFrame(updateLevel);
      };
      updateLevel();

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        await ctx.close().catch(() => undefined);
        const recType = recorder.mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: recType });
        try {
          const { durationSec, peaks } = await decodeAudioBlob(blob);
          const ext = recType.includes("mp4")
            ? "m4a"
            : recType.includes("ogg")
            ? "ogg"
            : "webm";
          const file = new File([blob], `voice-recording.${ext}`, {
            type: recType,
          });
          onSelectAudio(
            {
              id: `rec-${Date.now()}`,
              name: `🎙️ Voice (${durationSec.toFixed(1)}s)`,
              source: "recording",
              mimeType: recType,
              file,
              objectUrl: URL.createObjectURL(blob),
              durationSec,
              peaks,
            },
            null
          );
        } catch (err) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not decode voice recording."
          );
        }
      };

      recorder.start(150);
      setIsRecording(true);
      setRecordSeconds(0);
      const startedAt = Date.now();
      timerRef.current = window.setInterval(() => {
        const elapsed = (Date.now() - startedAt) / 1000;
        setRecordSeconds(Number(elapsed.toFixed(1)));
        if (elapsed >= 10) stopRecording();
      }, 100);
    } catch {
      setError(
        "Microphone permission was denied or no microphone device was found."
      );
    }
  };

  return (
    <div className="min-w-0 space-y-4">
      {!hideHeadingAndTabs && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-[var(--font-display)] text-base font-bold text-[#17172D]">
            {t.step2Title}
          </h3>
          {selectedAudio && (
            <span className="inline-flex max-w-full items-center gap-1 rounded-full border border-[#17172D]/10 bg-[#A8E6C2]/55 px-2.5 py-0.5 text-xs font-bold text-[#17172D]">
              <Check className="h-3.5 w-3.5 shrink-0 text-[#075E54]" />
              <span className="truncate">{selectedAudio.name}</span>
            </span>
          )}
        </div>
      )}

      {videoAudio && (
        <div
          className={`flex min-w-0 flex-wrap items-center justify-between gap-2.5 overflow-hidden rounded-2xl border p-3 sm:p-3.5 ${
            selectedAudio?.source === "video"
              ? "border-[#A8E6C2] bg-[#A8E6C2]/30"
              : "border-[#17172D]/15 bg-[#FFF9EC]"
          }`}
        >
          <div className="flex min-w-0 items-start gap-2.5">
            <span
              className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                selectedAudio?.source === "video"
                  ? "bg-[#A8E6C2] text-[#075E54]"
                  : "bg-[#FFD43B] text-[#17172D]"
              }`}
            >
              {selectedAudio?.source === "video" ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <Film className="h-4 w-4" />
              )}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-extrabold text-[#17172D] sm:text-sm">
                {selectedAudio?.source === "video"
                  ? `Using original audio from your video (${videoAudio.durationSec.toFixed(1)}s)`
                  : `Your uploaded video has built-in audio (${videoAudio.durationSec.toFixed(1)}s)`}
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-[#17172D]/70">
                {selectedAudio?.source === "video"
                  ? "You can jump straight to Style & Build — or pick another sound below to replace it."
                  : "Want your video's own sound back without re-uploading?"}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (previewingId === videoAudio.id) {
                  stopPreview();
                  return;
                }
                stopPreview();
                onSelectAudio(videoAudio, null);
                const audio = new Audio(videoAudio.objectUrl);
                previewAudioRef.current = audio;
                setPreviewingId(videoAudio.id);
                audio.onended = () => setPreviewingId(null);
                void audio.play().catch(() => setPreviewingId(null));
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#17172D]/15 bg-white px-3 py-1.5 text-xs font-bold text-[#17172D] transition-colors hover:bg-slate-50"
            >
              {previewingId === videoAudio.id ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  Stop
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Preview
                </>
              )}
            </button>

            {selectedAudio?.source !== "video" && (
              <button
                type="button"
                onClick={() => {
                  stopPreview();
                  onSelectAudio(videoAudio, null);
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-[#17172D] px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-slate-800"
              >
                Use Video Audio
              </button>
            )}
          </div>
        </div>
      )}

      {/* Segmented Source Tabs */}
      {!hideHeadingAndTabs && (
        <div
          role="tablist"
          aria-label="Sound source tabs"
          className="grid min-w-0 grid-cols-3 gap-1 rounded-xl border border-[#17172D]/10 bg-[#FFF9EC] p-1"
        >
          <button
            role="tab"
            type="button"
            aria-selected={tab === "library"}
            onClick={() => setInternalTab("library")}
            className={`flex min-w-0 items-center justify-center gap-1 rounded-lg px-2 py-2 text-xs transition-all sm:gap-1.5 sm:px-3 sm:text-sm ${
              tab === "library"
                ? "bg-white font-semibold text-[#17172D] shadow-xs"
                : "font-medium text-slate-600 hover:text-[#17172D]"
            }`}
          >
            <Music className="h-3.5 w-3.5 shrink-0" />
            <span className="sm:hidden">Sounds</span>
            <span className="hidden truncate sm:inline">Soundboard</span>
          </button>

          <button
            role="tab"
            type="button"
            aria-selected={tab === "upload"}
            onClick={() => setInternalTab("upload")}
            className={`flex min-w-0 items-center justify-center gap-1 rounded-lg px-2 py-2 text-xs transition-all sm:gap-1.5 sm:px-3 sm:text-sm ${
              tab === "upload"
                ? "bg-white font-semibold text-[#17172D] shadow-xs"
                : "font-medium text-slate-600 hover:text-[#17172D]"
            }`}
          >
            <FileAudio className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Upload</span>
          </button>

          <button
            role="tab"
            type="button"
            aria-selected={tab === "record"}
            onClick={() => setInternalTab("record")}
            className={`flex min-w-0 items-center justify-center gap-1 rounded-lg px-2 py-2 text-xs transition-all sm:gap-1.5 sm:px-3 sm:text-sm ${
              tab === "record"
                ? "bg-white font-semibold text-[#17172D] shadow-xs"
                : "font-medium text-slate-600 hover:text-[#17172D]"
            }`}
          >
            <Mic className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Record</span>
          </button>
        </div>
      )}

      {/* Tab 1: Interactive Audio Track Cards + Category Dropdown */}
      {tab === "library" && (
        <div className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search sounds (Huh, Bruh, Tamil, Sinhala...)"
                aria-label="Search sound effects"
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-[#17172D] placeholder:text-slate-400 focus:border-[#3155E8] focus:outline-none sm:text-sm"
              />
            </div>

            <select
              aria-label="Filter sound category"
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as SoundCategory | "All")
              }
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-[#3155E8] focus:outline-none sm:w-44 sm:text-sm"
            >
              <option value="All">All categories</option>
              {SOUND_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="grid max-h-60 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
            {filteredPresets.map((preset) => {
              const isSelected = selectedPresetId === preset.id;
              const isPreviewing = previewingId === preset.id;
              const isLoading = loadingPresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  disabled={isLoading}
                  onClick={() => void handleTapPresetPill(preset)}
                  className={`flex items-center justify-between gap-2.5 rounded-xl border p-2.5 text-left transition-all ${
                    isSelected
                      ? "border-[#17172D]/40 bg-[#FFF3D6]/70 ring-1 ring-[#17172D]/15"
                      : "border-[#17172D]/10 bg-white hover:border-[#3155E8]/45 hover:bg-[#FFF9EC]/50"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-base ${
                        isSelected ? "bg-[#FFD43B]" : "bg-[#FFF9EC]"
                      }`}
                      aria-hidden="true"
                    >
                      {preset.emoji}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-bold text-[#17172D]">
                        {preset.name}
                      </span>
                      <span className="block truncate text-[11px] font-medium text-[#17172D]/50">
                        {preset.category} • {preset.durationSec.toFixed(1)}s
                      </span>
                    </span>
                  </span>

                  <span
                    className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors ${
                      isSelected || isPreviewing
                        ? "bg-[#17172D] text-[#FFD43B]"
                        : "bg-[#FFF9EC] text-[#17172D]/70"
                    }`}
                  >
                    {isPreviewing ? (
                      <span className="flex h-3 items-end gap-0.5" aria-hidden="true">
                        <span className="animate-wave-bar h-full w-0.5 rounded-full bg-[#FFD43B]" />
                        <span className="animate-wave-bar h-full w-0.5 rounded-full bg-[#FFD43B] [animation-delay:0.2s]" />
                        <span className="animate-wave-bar h-full w-0.5 rounded-full bg-[#FFD43B] [animation-delay:0.4s]" />
                      </span>
                    ) : (
                      <Play className="ml-0.5 h-3 w-3 fill-current" />
                    )}
                  </span>
                </button>
              );
            })}
            {filteredPresets.length === 0 && (
              <p className="col-span-full py-6 text-center text-xs font-medium text-slate-500">
                No sounds match &ldquo;{query}&rdquo;.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Upload Audio */}
      {tab === "upload" && (
        <div className="rounded-2xl border-2 border-dashed border-[#17172D]/20 bg-[#FFF9EC]/75 p-6 text-center">
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/mpeg,audio/mp3,audio/wav,audio/mp4,audio/x-m4a,audio/ogg,audio/webm,.mp3,.wav,.m4a,.ogg"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleAudioUpload(f);
              e.target.value = "";
            }}
          />
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-[#A8E6C2] text-[#17172D] shadow-xs ring-1 ring-[#17172D]/15">
            <Upload className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm font-bold text-[#17172D]">
            Drop or choose MP3, WAV, M4A, or OGG
          </p>
          <p className="mt-1 text-xs text-[#17172D]/60">
            Processed privately in your browser — never uploaded.
          </p>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-4 inline-flex items-center justify-center rounded-xl bg-[#3155E8] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#2240C4]"
          >
            Choose Audio File
          </button>
        </div>
      )}

      {/* Tab 3: Record Voice */}
      {tab === "record" && (
        <div className="rounded-2xl border border-[#17172D]/12 bg-[#FFF9EC]/75 p-6 text-center">
          <p className="text-sm font-bold text-[#17172D]">
            Record your own voice reaction (up to 10s)
          </p>
          <div className="mx-auto mt-3.5 flex h-2.5 max-w-xs overflow-hidden rounded-full bg-slate-200/80">
            <div
              className="bg-gradient-to-r from-[#F45C9A] to-[#3155E8] transition-all duration-75"
              style={{ width: `${Math.round(micLevel * 100)}%` }}
            />
          </div>
          <div className="mt-3 font-[var(--font-display)] text-2xl font-extrabold tabular-nums text-[#17172D]">
            {recordSeconds.toFixed(1)}s{" "}
            <span className="text-sm font-semibold text-slate-400">/ 10.0s</span>
          </div>
          <div className="mt-3.5 flex justify-center">
            {!isRecording ? (
              <button
                type="button"
                onClick={() => void startRecording()}
                className="inline-flex items-center gap-2 rounded-full bg-[#F45C9A] px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-[#F45C9A]/25 transition-transform hover:-translate-y-0.5 hover:bg-pink-600"
              >
                <Mic className="h-4 w-4" />
                Start Recording
              </button>
            ) : (
              <button
                type="button"
                onClick={stopRecording}
                className="inline-flex items-center gap-2 rounded-full bg-[#17172D] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-slate-800"
              >
                <Square className="h-3.5 w-3.5 fill-current text-[#F45C9A]" />
                Stop & Use Voice
              </button>
            )}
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

      {/* Guided Step Footer */}
      {(onBackStep || onNextStep) && (
        <div className="flex items-center justify-between pt-1">
          {onBackStep ? (
            <button
              type="button"
              onClick={onBackStep}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#17172D]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Visual
            </button>
          ) : (
            <span />
          )}
          {onNextStep && (
            <button
              type="button"
              onClick={onNextStep}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#17172D] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
            >
              Next: Style & Timing
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
