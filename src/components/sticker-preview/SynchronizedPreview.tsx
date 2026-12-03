"use client";

import React, { useEffect, useImperativeHandle, useRef, useState } from "react";
import {
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { AudioInput, StickerProjectSettings, VisualInput } from "@/types/sticker";
import { renderProcessedAudioWav } from "@/lib/audio/effects";
import { computeCropPercentages } from "@/lib/canvas/crop";
import { computeMotionTransform } from "@/lib/canvas/motion";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface SynchronizedPreviewProps {
  visual: VisualInput | null;
  audio: AudioInput | null;
  settings: StickerProjectSettings;
  embedded?: boolean;
  onTimeUpdate?: (sec: number) => void;
  onPlayStateChange?: (playing: boolean) => void;
  previewControlRef?: React.Ref<{ toggle: () => void } | null>;
}

function getBgClass(bg: StickerProjectSettings["background"]): string {
  switch (bg) {
    case "cream":
      return "bg-[#FFF9EC]";
    case "dark":
      return "bg-[#17172D]";
    case "yellow":
      return "bg-[#FFD43B]";
    case "pink":
      return "bg-[#F45C9A]";
    case "blue":
      return "bg-[#3155E8]";
    case "transparent":
    default:
      return "studio-checkerboard";
  }
}

export function SynchronizedPreview({
  visual,
  audio,
  settings,
  embedded = false,
  onTimeUpdate,
  onPlayStateChange,
  previewControlRef,
}: SynchronizedPreviewProps) {
  const { t } = useI18n();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [previewVolume, setPreviewVolume] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [renderingPreview, setRenderingPreview] = useState(false);
  const [previewPhase, setPreviewPhase] = useState(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const previewAudioUrlRef = useRef<string | null>(null);
  const rafRef = useRef<number | null>(null);

  const clipDuration = Math.max(
    0.4,
    Math.min(10, Number((settings.audioEndSec - settings.audioStartSec).toFixed(2)))
  );

  const cleanupPlayback = () => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioElRef.current) {
      audioElRef.current.pause();
    }
    if (videoRef.current) {
      videoRef.current.pause();
    }
  };

  useEffect(() => {
    return () => {
      cleanupPlayback();
      if (previewAudioUrlRef.current) {
        URL.revokeObjectURL(previewAudioUrlRef.current);
      }
    };
  }, []);

  // Re-sync volume/mute in real time
  useEffect(() => {
    if (audioElRef.current) {
      audioElRef.current.muted = isMuted;
      audioElRef.current.volume = Math.max(0, Math.min(1, previewVolume));
    }
  }, [isMuted, previewVolume]);

  // Subtle live motion preview loop when a photo motion preset is active
  useEffect(() => {
    if (!visual || visual.kind !== "image" || settings.motionPreset === "none") {
      return;
    }
    let animId = 0;
    const startMs = performance.now();
    const tickMotion = (now: number) => {
      const elapsedSec = (now - startMs) / 1000;
      setPreviewPhase((elapsedSec % 1.5) / 1.5);
      animId = window.requestAnimationFrame(tickMotion);
    };
    animId = window.requestAnimationFrame(tickMotion);
    return () => window.cancelAnimationFrame(animId);
  }, [visual, settings.motionPreset]);

  const activeMotion =
    visual?.kind === "image" && settings.motionPreset !== "none"
      ? computeMotionTransform(settings.motionPreset, previewPhase)
      : null;

  const startSynchronized = async (fromSec = 0) => {
    if (!audio) return;
    cleanupPlayback();
    setRenderingPreview(true);
    try {
      const { wavBlob } = await renderProcessedAudioWav({
        sourceBlob: audio.file,
        startSec: settings.audioStartSec,
        endSec: settings.audioEndSec,
        volume: settings.volume,
        playbackSpeed: settings.playbackSpeed,
        effect: settings.voiceEffect,
      });

      if (previewAudioUrlRef.current) {
        URL.revokeObjectURL(previewAudioUrlRef.current);
      }
      const wavUrl = URL.createObjectURL(wavBlob);
      previewAudioUrlRef.current = wavUrl;

      const audioEl = new Audio(wavUrl);
      audioEl.muted = isMuted;
      audioEl.volume = Math.max(0, Math.min(1, previewVolume));
      audioEl.currentTime = Math.min(fromSec, clipDuration);
      audioElRef.current = audioEl;

      if (videoRef.current && visual?.kind === "video") {
        videoRef.current.currentTime = settings.videoStartSec + fromSec;
        videoRef.current.playbackRate = settings.playbackSpeed;
        await videoRef.current.play().catch(() => undefined);
      }

      await audioEl.play();
      setIsPlaying(true);
      onPlayStateChange?.(true);

      const tick = () => {
        if (!audioElRef.current) return;
        const t = audioElRef.current.currentTime;
        const clamped = Math.min(clipDuration, t);
        setCurrentTime(clamped);
        onTimeUpdate?.(clamped);
        if (audioElRef.current.ended || t >= clipDuration) {
          setIsPlaying(false);
          onPlayStateChange?.(false);
          setCurrentTime(0);
          onTimeUpdate?.(0);
          if (videoRef.current) {
            videoRef.current.pause();
            videoRef.current.currentTime = settings.videoStartSec;
          }
          return;
        }
        rafRef.current = window.requestAnimationFrame(tick);
      };
      rafRef.current = window.requestAnimationFrame(tick);
    } finally {
      setRenderingPreview(false);
    }
  };

  const togglePlay = () => {
    if (isPlaying) {
      cleanupPlayback();
      setIsPlaying(false);
      onPlayStateChange?.(false);
    } else {
      void startSynchronized(currentTime >= clipDuration - 0.05 ? 0 : currentTime);
    }
  };

  useImperativeHandle(previewControlRef, () => ({
    toggle: togglePlay,
  }));

  const handleRestart = () => {
    setCurrentTime(0);
    void startSynchronized(0);
  };

  const cropPct =
    visual && settings.cropMode === "cover"
      ? computeCropPercentages(visual.width, visual.height, settings.cropBox)
      : null;

  return (
    <div className={embedded ? "min-w-0 space-y-3" : "studio-panel min-w-0 p-4 sm:p-5"}>
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {!embedded && (
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#3155E8] text-xs font-semibold text-white">
              4
            </span>
          )}
          <h3 className="font-[var(--font-display)] text-xs font-extrabold uppercase tracking-wide text-[#17172D]/70">
            STICKER PREVIEW (512×512)
          </h3>
        </div>
        <span className="rounded-full border border-[#075E54]/25 bg-[#A8E6C2]/60 px-2.5 py-0.5 text-[11px] font-bold text-[#075E54]">
          WhatsApp Format • {clipDuration.toFixed(1)}s
        </span>
      </div>

      {/* 512x512 Square Canvas Preview */}
      <div
        className={`relative mx-auto aspect-square w-full max-w-[240px] overflow-hidden rounded-2xl border-2 border-[#17172D]/15 shadow-md shadow-slate-900/8 sm:max-w-[270px] ${getBgClass(
          settings.background
        )}`}
      >
        {visual ? (
          <div
            style={
              activeMotion
                ? {
                    transform: `translate(${(activeMotion.translateX / 512) * 100}%, ${(activeMotion.translateY / 512) * 100}%) scale(${activeMotion.scale}) rotate(${activeMotion.rotateDeg}deg)`,
                  }
                : undefined
            }
            className={`relative h-full w-full ${
              !activeMotion && isPlaying ? "scale-[1.03] transition-transform" : ""
            }`}
          >
            {visual.kind === "video" ? (
              <video
                ref={videoRef}
                src={visual.objectUrl}
                muted
                playsInline
                loop
                style={
                  cropPct
                    ? {
                        width: `${cropPct.imgWidthPct}%`,
                        height: `${cropPct.imgHeightPct}%`,
                        left: `${cropPct.imgLeftPct}%`,
                        top: `${cropPct.imgTopPct}%`,
                        maxWidth: "none",
                      }
                    : undefined
                }
                className={
                  cropPct
                    ? "absolute object-fill"
                    : "h-full w-full object-contain"
                }
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={visual.objectUrl}
                alt="Sticker preview"
                style={
                  cropPct
                    ? {
                        width: `${cropPct.imgWidthPct}%`,
                        height: `${cropPct.imgHeightPct}%`,
                        left: `${cropPct.imgLeftPct}%`,
                        top: `${cropPct.imgTopPct}%`,
                        maxWidth: "none",
                      }
                    : undefined
                }
                className={
                  cropPct
                    ? "absolute object-fill"
                    : "h-full w-full object-contain"
                }
              />
            )}
          </div>
        ) : (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center">
            <span
              className="mb-2.5 flex h-12 w-12 items-center justify-center rounded-2xl border border-dashed border-[#3155E8]/30 bg-white text-xl shadow-xs"
              aria-hidden="true"
            >
              ✨
            </span>
            <p className="max-w-[190px] text-xs font-semibold leading-relaxed text-slate-600">
              Preview updates live here
            </p>
            <p className="mt-1 max-w-[190px] text-[11px] text-slate-400">
              Upload a photo, GIF, clip, or audio above
            </p>
          </div>
        )}

        {/* Caption Overlay Preview */}
        {settings.caption.trim() && (
          <div
            className={`pointer-events-none absolute inset-x-3 text-center font-[var(--font-display)] text-xl font-extrabold tracking-tight text-[#FFD43B] drop-shadow-[0_2px_0_#17172D] ${
              settings.captionPosition === "top" ? "top-3" : "bottom-3"
            }`}
            style={{
              WebkitTextStroke: "1.5px #17172D",
            }}
          >
            {settings.caption}
          </div>
        )}

        {/* Active sound indicator */}
        {audio && (
          <div className="absolute right-2.5 top-2.5 flex items-center gap-1 rounded-full bg-[#17172D]/85 px-2.5 py-0.5 text-[10px] font-semibold text-white">
            <Volume2 className="h-3 w-3" />
            {isPlaying ? "PLAYING" : "SOUND"}
          </div>
        )}
      </div>

      {/* Sleek Timeline & Player Controls */}
      <div className="space-y-2.5 rounded-2xl bg-white/85 p-3 ring-1 ring-slate-200/70">
        <div className="flex items-center gap-2">
          <span className="w-9 text-[11px] font-semibold tabular-nums text-slate-500">
            {currentTime.toFixed(1)}s
          </span>
          <input
            type="range"
            aria-label="Preview timeline"
            min={0}
            max={clipDuration}
            step={0.1}
            value={currentTime}
            onChange={(e) => {
              const t = Number(e.target.value);
              setCurrentTime(t);
              if (isPlaying) void startSynchronized(t);
            }}
            className="flex-1 accent-[#3155E8]"
          />
          <span className="w-9 text-right text-[11px] font-semibold tabular-nums text-slate-500">
            {clipDuration.toFixed(1)}s
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={!visual || !audio || renderingPreview}
              onClick={togglePlay}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#17172D]/15 bg-[#FFD43B] px-4 py-1.5 text-xs font-bold text-[#17172D] transition-colors hover:bg-[#f5c828] disabled:opacity-45"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  {t.pauseBtn}
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  {renderingPreview ? "..." : t.playBtn}
                </>
              )}
            </button>

            <button
              type="button"
              disabled={!visual || !audio || renderingPreview}
              onClick={handleRestart}
              aria-label="Restart synchronized preview"
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-45"
            >
              <RotateCcw className="h-3 w-3" />
              {t.restartBtn}
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsMuted((m) => !m)}
              aria-label={isMuted ? "Unmute preview" : "Mute preview"}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50"
            >
              {isMuted ? (
                <VolumeX className="h-3.5 w-3.5 text-rose-500" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-slate-700" />
              )}
            </button>
            <input
              type="range"
              aria-label="Preview volume"
              min={0}
              max={1}
              step={0.05}
              value={previewVolume}
              onChange={(e) => setPreviewVolume(Number(e.target.value))}
              className="w-14 accent-[#3155E8] sm:w-16"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
