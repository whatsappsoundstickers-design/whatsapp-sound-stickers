"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  FileAudio,
  Mic,
  Music,
  Pause,
  Play,
  Search,
  Square,
  Upload,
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
  onSelectAudio: (audio: AudioInput, presetId?: string | null) => void;
}

type SoundTab = "library" | "upload" | "record";

export function SoundStep({
  selectedAudio,
  selectedPresetId,
  onSelectAudio,
}: SoundStepProps) {
  const { t } = useI18n();
  const [tab, setTab] = useState<SoundTab>("library");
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
    <div id="sounds" className="scroll-mt-24 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 -rotate-2 items-center justify-center rounded-full border-2 border-[#17172D] bg-[#F45C9A] font-[var(--font-display)] text-sm font-extrabold text-white shadow-[2px_2px_0px_#17172D]">
            2
          </span>
          <h3 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
            {t.step2Title}
          </h3>
        </div>
        {selectedAudio && (
          <span className="inline-flex items-center gap-1 rounded-full border-2 border-[#17172D] bg-[#A8E6C2] px-2.5 py-0.5 text-xs font-extrabold text-[#17172D]">
            <Check className="h-3.5 w-3.5" />
            {selectedAudio.name}
          </span>
        )}
      </div>

      {/* 3 Playful Tabs */}
      <div
        role="tablist"
        aria-label="Sound source tabs"
        className="grid grid-cols-3 gap-1.5 rounded-full border-2 border-[#17172D] bg-[#FFF3D6] p-1"
      >
        <button
          role="tab"
          type="button"
          aria-selected={tab === "library"}
          onClick={() => setTab("library")}
          className={`flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold transition-colors sm:text-sm ${
            tab === "library"
              ? "border-2 border-[#17172D] bg-[#17172D] text-white"
              : "text-[#17172D] hover:bg-white/60"
          }`}
        >
          <Music className="h-3.5 w-3.5" />
          <span>Sounds</span>
        </button>

        <button
          role="tab"
          type="button"
          aria-selected={tab === "upload"}
          onClick={() => setTab("upload")}
          className={`flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold transition-colors sm:text-sm ${
            tab === "upload"
              ? "border-2 border-[#17172D] bg-[#17172D] text-white"
              : "text-[#17172D] hover:bg-white/60"
          }`}
        >
          <FileAudio className="h-3.5 w-3.5" />
          <span>File</span>
        </button>

        <button
          role="tab"
          type="button"
          aria-selected={tab === "record"}
          onClick={() => setTab("record")}
          className={`flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold transition-colors sm:text-sm ${
            tab === "record"
              ? "border-2 border-[#17172D] bg-[#17172D] text-white"
              : "text-[#17172D] hover:bg-white/60"
          }`}
        >
          <Mic className="h-3.5 w-3.5" />
          <span>Record</span>
        </button>
      </div>

      {/* Tab 1: Chunky Playful Sound Pills (Tap once = Listen + Select!) */}
      {tab === "library" && (
        <div className="space-y-2.5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#17172D]/60" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search sounds (Huh, Bruh, Tamil, Sinhala...)"
                aria-label="Search sound effects"
                className="w-full rounded-full border-2 border-[#17172D] bg-white py-1.5 pl-8 pr-3 text-xs font-semibold text-[#17172D] placeholder:text-[#17172D]/50"
              />
            </div>
            <span className="text-[11px] font-bold text-[#17172D]/65">
              Tap any pill to hear & pick!
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(["All", ...SOUND_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full border-2 border-[#17172D] px-2.5 py-0.5 text-[11px] font-extrabold transition-colors ${
                  category === cat
                    ? "bg-[#FFD43B] text-[#17172D]"
                    : "bg-white text-[#17172D]/80 hover:bg-[#FFF3D6]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex max-h-56 flex-wrap gap-2 overflow-y-auto py-1 pr-1">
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
                  className={`inline-flex items-center gap-1.5 rounded-full border-2 border-[#17172D] px-3 py-1.5 text-xs font-extrabold transition-transform hover:-translate-y-0.5 ${
                    isSelected
                      ? "bg-[#FFD43B] text-[#17172D] shadow-[2px_2px_0px_#17172D]"
                      : "bg-white text-[#17172D] hover:bg-[#FFF3D6]"
                  }`}
                >
                  <span aria-hidden="true">{preset.emoji}</span>
                  <span>{preset.name}</span>
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#17172D]/10">
                    {isPreviewing ? (
                      <Pause className="h-2.5 w-2.5" />
                    ) : (
                      <Play className="h-2.5 w-2.5 fill-current" />
                    )}
                  </span>
                </button>
              );
            })}
            {filteredPresets.length === 0 && (
              <p className="w-full py-4 text-center text-xs font-semibold text-[#17172D]/70">
                No sounds match &ldquo;{query}&rdquo;.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Upload Audio */}
      {tab === "upload" && (
        <div className="rounded-2xl border-2 border-dashed border-[#17172D] bg-[#FFF9EC] p-5 text-center">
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
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#17172D] bg-[#A8E6C2] shadow-[2px_2px_0px_#17172D]">
            <Upload className="h-5 w-5 text-[#17172D]" />
          </div>
          <p className="mt-2.5 font-[var(--font-display)] text-sm font-extrabold text-[#17172D]">
            Drop or choose MP3, WAV, M4A, or OGG
          </p>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="neo-btn mt-3 rounded-xl bg-[#FFD43B] px-4 py-2 text-xs text-[#17172D]"
          >
            Choose Audio File
          </button>
        </div>
      )}

      {/* Tab 3: Record Voice */}
      {tab === "record" && (
        <div className="rounded-2xl border-2 border-[#17172D] bg-[#FFF9EC] p-4 text-center">
          <p className="font-[var(--font-display)] text-sm font-extrabold text-[#17172D]">
            Record your own voice (up to 10s!)
          </p>
          <div className="mx-auto mt-3 flex h-3.5 max-w-xs overflow-hidden rounded-full border-2 border-[#17172D] bg-white">
            <div
              className="bg-[#F45C9A] transition-all duration-75"
              style={{ width: `${Math.round(micLevel * 100)}%` }}
            />
          </div>
          <div className="mt-2 font-[var(--font-display)] text-xl font-extrabold tabular-nums text-[#17172D]">
            {recordSeconds.toFixed(1)}s / 10.0s
          </div>
          <div className="mt-3 flex justify-center">
            {!isRecording ? (
              <button
                type="button"
                onClick={() => void startRecording()}
                className="neo-btn inline-flex items-center gap-2 rounded-xl bg-[#F45C9A] px-5 py-2 text-xs text-white"
              >
                <Mic className="h-4 w-4" />
                Start Recording
              </button>
            ) : (
              <button
                type="button"
                onClick={stopRecording}
                className="neo-btn inline-flex items-center gap-2 rounded-xl bg-[#17172D] px-5 py-2 text-xs text-white"
              >
                <Square className="h-3.5 w-3.5 fill-current text-[#FFD43B]" />
                Stop & Use Voice
              </button>
            )}
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border-2 border-[#17172D] bg-[#F45C9A]/15 p-2.5 text-xs font-bold text-[#17172D]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F45C9A]" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
