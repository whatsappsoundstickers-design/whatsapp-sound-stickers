"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Download,
  ExternalLink,
  Loader2,
  Package,
  Radio,
  Send,
  Share2,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import {
  AudioInput,
  ExportBundle,
  StickerProjectSettings,
  VisualInput,
} from "@/types/sticker";
import {
  exportSynchronizedStickerBundle,
  validateExportInputs,
} from "@/lib/ffmpeg/engine";
import {
  DeviceCapabilityReport,
  detectDeviceCapabilities,
} from "@/lib/whatsapp/capability-detection";
import {
  ShareExperimentResult,
  runNativeShareAttempt,
} from "@/lib/whatsapp/native-share";
import { ChannelPublishModal } from "./ChannelPublishModal";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface ExportDeliveryStepProps {
  visual: VisualInput | null;
  audio: AudioInput | null;
  settings: StickerProjectSettings;
  onExportComplete?: (bundle: ExportBundle) => void;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function formatKb(bytes: number): string {
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function ExportDeliveryStep({
  visual,
  audio,
  settings,
  onExportComplete,
}: ExportDeliveryStepProps) {
  const { t } = useI18n();
  const [isExporting, setIsExporting] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [progressStage, setProgressStage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [bundle, setBundle] = useState<ExportBundle | null>(null);
  const [caps, setCaps] = useState<DeviceCapabilityReport | null>(null);
  const [showSendDrawer, setShowSendDrawer] = useState(false);
  const [showChannelModal, setShowChannelModal] = useState(false);
  const [channelWorkerOnline, setChannelWorkerOnline] = useState(false);
  const [showExtraFiles, setShowExtraFiles] = useState(false);
  const [shareLog, setShareLog] = useState<ShareExperimentResult | null>(null);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      setCaps(detectDeviceCapabilities());
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (!bundle) return;
    let active = true;
    void (async () => {
      try {
        const res = await fetch("/api/channel/status", { cache: "no-store" });
        const json = (await res.json().catch(() => ({}))) as {
          workerOnline?: boolean;
        };
        if (active) {
          setChannelWorkerOnline(Boolean(json.workerOnline));
        }
      } catch {
        if (active) setChannelWorkerOnline(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [bundle]);

  const validationErrors = validateExportInputs(visual, audio, settings);

  const handleGenerateBundle = async () => {
    if (!visual || !audio) return;
    setError(null);
    setShareLog(null);
    setIsExporting(true);
    setProgressPct(2);
    setProgressStage("Getting your sticker ready...");

    try {
      const result = await exportSynchronizedStickerBundle({
        visual,
        audio,
        settings,
        onProgress: (pct, stage) => {
          setProgressPct(pct);
          setProgressStage(stage);
        },
      });
      setBundle(result);
      onExportComplete?.(result);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : typeof err === "string"
          ? err
          : err
          ? JSON.stringify(err)
          : "FFmpeg export failed. Try a shorter clip or a different file.";
      setError(
        msg || "FFmpeg export failed. Try a shorter clip or a different file."
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleNativeShare = async (
    mode: "mp4" | "webp" | "webp-ogg" | "ogg"
  ) => {
    if (!bundle) return;
    let files: File[] = [];
    let label = "";

    if (mode === "mp4") {
      files = [
        new File([bundle.stickerMp4], "whatsapp-sound-sticker.mp4", {
          type: "video/mp4",
        }),
      ];
      label = "Share MP4 Video (512×512 H.264/AAC)";
    } else if (mode === "webp") {
      files = [
        new File([bundle.stickerWebp], "whatsapp-sticker.webp", {
          type: "image/webp",
        }),
      ];
      label = "Share Animated WebP";
    } else if (mode === "ogg") {
      files = [
        new File([bundle.audioOgg], "whatsapp-sticker-sound.ogg", {
          type: "audio/ogg",
        }),
      ];
      label = "Share OGG Opus Audio";
    } else {
      files = [
        new File(
          [bundle.stickerWebpExperimental || bundle.stickerWebp],
          "whatsapp-sticker.webp",
          { type: "image/webp" }
        ),
        new File([bundle.audioOgg], "whatsapp-sticker-sound.ogg", {
          type: "audio/ogg",
        }),
      ];
      label = "Share WebP + OGG Pair";
    }

    const res = await runNativeShareAttempt({
      testId: `prod-${mode}`,
      label,
      files,
      title: "WhatsApp Sound Sticker",
      text: "Made with whatsappsoundstickers.com",
    });
    setShareLog(res);
  };

  return (
    <div className="sketch-card space-y-3.5 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 -rotate-2 items-center justify-center rounded-full border-2 border-[#17172D] bg-[#FFD43B] font-[var(--font-display)] text-xs font-extrabold text-[#17172D]">
            5
          </span>
          <h3 className="font-[var(--font-display)] text-lg font-extrabold text-[#17172D]">
            {t.step5Title}
          </h3>
        </div>
        {bundle && (
          <span className="rounded-full border-2 border-[#17172D] bg-[#A8E6C2] px-2.5 py-0.5 text-xs font-extrabold text-[#17172D]">
            Ready! ({bundle.durationSec.toFixed(1)}s)
          </span>
        )}
      </div>

      {/* Primary Generate Button */}
      <button
        type="button"
        disabled={isExporting || validationErrors.length > 0}
        onClick={() => void handleGenerateBundle()}
        className="neo-btn flex w-full items-center justify-center gap-2 rounded-2xl bg-[#F45C9A] px-5 py-3.5 text-base text-white"
      >
        {isExporting ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            Making Sticker ({progressPct}%)...
          </>
        ) : (
          <>
            <Sparkles className="h-5 w-5" />
            {bundle ? t.remakeBtn : t.buildBundleBtn}
          </>
        )}
      </button>

      {validationErrors.length > 0 && !bundle && (
        <p className="text-center text-xs font-semibold text-[#17172D]/70">
          {validationErrors[0]}
        </p>
      )}

      {isExporting && (
        <div className="space-y-1.5 rounded-2xl border-2 border-[#17172D] bg-[#FFF9EC] p-3">
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span>{progressStage}</span>
            <span>{progressPct}%</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full border border-[#17172D] bg-white">
            <div
              className="h-full bg-[#3155E8] transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-2xl border-2 border-[#17172D] bg-[#F45C9A]/15 p-3 text-xs font-bold text-[#17172D]"
        >
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#F45C9A]" />
          <span>{error}</span>
        </div>
      )}

      {/* Clean Generated Actions */}
      {bundle && (
        <div className="space-y-3">
          {bundle.warnings.length > 0 && (
            <div className="rounded-2xl border-2 border-[#17172D] bg-[#FFD43B]/35 p-3 text-xs font-bold text-[#17172D]">
              {bundle.warnings.map((w, i) => (
                <p key={i} className="flex items-start gap-1.5">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{w}</span>
                </p>
              ))}
            </div>
          )}

          {/* Primary SEND TO WHATSAPP */}
          <button
            type="button"
            onClick={() => setShowSendDrawer((s) => !s)}
            className="neo-btn flex w-full items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-5 py-3 text-base text-[#17172D]"
          >
            <Send className="h-5 w-5" />
            {t.sendWhatsAppBtn}
          </button>

          {showSendDrawer && caps && (
            <div className="space-y-3 rounded-2xl border-2 border-[#17172D] bg-[#FFF9EC] p-3.5">
              <p className="font-[var(--font-display)] text-sm font-extrabold text-[#17172D]">
                {caps.osName} • {caps.browserName}
              </p>
              <p className="text-xs leading-relaxed text-[#17172D]/85">
                {caps.nativeBoundarySummary}
              </p>

              <div className="grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={!caps.canShareMp4}
                  onClick={() => void handleNativeShare("mp4")}
                  className="neo-btn inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FFD43B] px-3 py-2 text-xs text-[#17172D]"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  {caps.canShareMp4 ? "Share Video (MP4)" : "Share Unavailable"}
                </button>

                <a
                  href="https://wa.me/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="neo-btn inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#A8E6C2] px-3 py-2 text-xs text-[#17172D]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open WhatsApp
                </a>
              </div>

              {shareLog && (
                <div className="rounded-xl border border-[#17172D] bg-white p-2.5 text-xs">
                  <p className="font-extrabold text-[#17172D]">
                    {shareLog.label} — {shareLog.status}
                  </p>
                  <p className="mt-1 text-[#17172D]/80">
                    {shareLog.whatHappened}
                  </p>
                </div>
              )}

              <Link
                href="/blog/android-ios-whatsapp-native-sticker-handoff-explained"
                className="inline-flex items-center gap-1 text-xs font-extrabold text-[#3155E8] underline"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Why can&apos;t browsers auto-import stickers? Read Android &amp; iOS Guide
              </Link>
            </div>
          )}

          {/* Two simple primary downloads */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() =>
                downloadBlob(bundle.stickerMp4, "whatsapp-sound-sticker.mp4")
              }
              className="neo-btn flex items-center justify-between rounded-xl bg-[#FFF9EC] px-3 py-2.5 text-xs text-[#17172D]"
            >
              <span className="truncate font-extrabold">Video (MP4)</span>
              <span className="ml-1 flex items-center gap-1 text-[10px] text-[#3155E8]">
                {formatKb(bundle.stickerMp4.size)}
                <Download className="h-3.5 w-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                downloadBlob(bundle.stickerWebp, "whatsapp-sticker.webp")
              }
              className="neo-btn flex items-center justify-between rounded-xl bg-[#FFF9EC] px-3 py-2.5 text-xs text-[#17172D]"
            >
              <span className="truncate font-extrabold">Sticker (WebP)</span>
              <span className="ml-1 flex items-center gap-1 text-[10px] text-[#3155E8]">
                {formatKb(bundle.stickerWebp.size)}
                <Download className="h-3.5 w-3.5" />
              </span>
            </button>
          </div>

          {channelWorkerOnline && (
            <button
              type="button"
              onClick={() => setShowChannelModal(true)}
              className="neo-btn flex w-full items-center justify-center gap-2 rounded-xl bg-[#FFD43B] px-4 py-2.5 text-xs text-[#17172D]"
            >
              <Radio className="h-4 w-4 text-[#075E54]" />
              Post to WhatsApp Channel & Forward
            </button>
          )}

          {/* Collapsible Extra Files & Technical Details */}
          <div className="rounded-2xl border-2 border-dashed border-[#17172D]/35 bg-[#FFF9EC]/70">
            <button
              type="button"
              onClick={() => setShowExtraFiles((v) => !v)}
              aria-expanded={showExtraFiles}
              className="flex w-full items-center justify-between px-3.5 py-2 text-xs font-extrabold text-[#17172D]"
            >
              <span className="inline-flex items-center gap-1.5">
                <Package className="h-3.5 w-3.5 text-[#3155E8]" />
                {t.extraFilesBtn}
              </span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${
                  showExtraFiles ? "rotate-180" : ""
                }`}
              />
            </button>

            {showExtraFiles && (
              <div className="space-y-2 border-t-2 border-dashed border-[#17172D]/20 p-3">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => downloadBlob(bundle.audioOgg, "audio.ogg")}
                    className="neo-btn flex items-center justify-between rounded-xl bg-white px-2.5 py-1.5 text-[11px] text-[#17172D]"
                  >
                    <span>audio.ogg</span>
                    <span>{formatKb(bundle.audioOgg.size)}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadBlob(bundle.audioMp3, "audio.mp3")}
                    className="neo-btn flex items-center justify-between rounded-xl bg-white px-2.5 py-1.5 text-[11px] text-[#17172D]"
                  >
                    <span>audio.mp3</span>
                    <span>{formatKb(bundle.audioMp3.size)}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadBlob(bundle.coverJpg, "cover.jpg")}
                    className="neo-btn flex items-center justify-between rounded-xl bg-white px-2.5 py-1.5 text-[11px] text-[#17172D]"
                  >
                    <span>cover.jpg</span>
                    <span>{formatKb(bundle.coverJpg.size)}</span>
                  </button>
                  {bundle.stickerWebpExperimental && (
                    <button
                      type="button"
                      onClick={() =>
                        downloadBlob(
                          bundle.stickerWebpExperimental!,
                          "experimental-exif-sticker.webp"
                        )
                      }
                      className="neo-btn flex items-center justify-between rounded-xl bg-[#FFD43B]/35 px-2.5 py-1.5 text-[11px] text-[#17172D]"
                    >
                      <span>EXIF WebP</span>
                      <span>
                        {formatKb(bundle.stickerWebpExperimental.size)}
                      </span>
                    </button>
                  )}
                </div>

                <div className="rounded-xl border border-[#17172D]/25 bg-white p-2 text-[10px] text-[#17172D]/80">
                  <div className="flex items-center gap-1 font-extrabold text-[#17172D]">
                    <CheckCircle2 className="h-3 w-3 text-[#075E54]" />
                    WebP ({bundle.webpFpsUsed}fps, Q{bundle.webpQualityUsed}) •
                    EXIF 0x5741:{" "}
                    {bundle.metadataVerified ? "Verified" : "Partial"}
                  </div>
                  <p className="mt-0.5 truncate font-mono">
                    sound-sha256: {bundle.soundSha256Base64}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {showChannelModal && bundle && (
        <ChannelPublishModal
          bundle={bundle}
          defaultTitle={settings.caption || "My Sound Sticker"}
          defaultEmojis={settings.emojis}
          onClose={() => setShowChannelModal(false)}
        />
      )}
    </div>
  );
}
