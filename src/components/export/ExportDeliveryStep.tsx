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
  embedded?: boolean;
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
  embedded = false,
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
  const [channelStatus, setChannelStatus] = useState<{
    configured: boolean;
    workerOnline: boolean;
    channelUrl: string | null;
  }>({
    configured: false,
    workerOnline: false,
    channelUrl: null,
  });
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
          configured?: boolean;
          workerOnline?: boolean;
          channelUrl?: string | null;
        };
        if (active) {
          setChannelStatus({
            configured: Boolean(json.configured),
            workerOnline: Boolean(json.workerOnline),
            channelUrl: json.channelUrl ?? null,
          });
        }
      } catch {
        if (active) {
          setChannelStatus({
            configured: false,
            workerOnline: false,
            channelUrl: null,
          });
        }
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
    <div
      className={
        embedded
          ? "min-w-0 space-y-3"
          : "studio-panel min-w-0 space-y-3.5 p-4 sm:p-5"
      }
    >
      {(!embedded || bundle) && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {!embedded && (
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                  bundle
                    ? "bg-emerald-600 text-white"
                    : "bg-[#3155E8] text-white"
                }`}
              >
                5
              </span>
            )}
            <h3 className="font-[var(--font-display)] text-sm font-bold uppercase tracking-wide text-slate-600">
              {t.step5Title}
            </h3>
          </div>
          {bundle && (
            <span className="rounded-full bg-emerald-100/80 px-2.5 py-0.5 text-xs font-semibold text-emerald-900">
              Ready ({bundle.durationSec.toFixed(1)}s)
            </span>
          )}
        </div>
      )}

      {/* Primary Generate Button */}
      <button
        type="button"
        disabled={isExporting || validationErrors.length > 0}
        onClick={() => void handleGenerateBundle()}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#3155E8] px-5 py-3 text-sm font-bold text-white shadow-sm shadow-[#3155E8]/25 transition-all hover:-translate-y-0.5 hover:bg-[#2240C4] disabled:translate-y-0 disabled:cursor-not-allowed disabled:bg-[#17172D]/15 disabled:text-[#17172D]/45 disabled:shadow-none"
      >
        {isExporting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Making Sticker ({progressPct}%)...
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            {bundle ? t.remakeBtn : t.buildBundleBtn}
          </>
        )}
      </button>

      {validationErrors.length > 0 && !bundle && (
        <p className="text-center text-xs font-medium text-slate-500">
          {validationErrors[0]}
        </p>
      )}

      {isExporting && (
        <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3">
          <div className="flex items-center justify-between text-xs font-medium text-slate-700">
            <span>{progressStage}</span>
            <span>{progressPct}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-200">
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
          className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800"
        >
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Clean Generated Actions */}
      {bundle && (
        <div className="space-y-3">
          {bundle.warnings.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-900">
              {bundle.warnings.map((w, i) => (
                <p key={i} className="flex items-start gap-1.5">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <span>{w}</span>
                </p>
              ))}
            </div>
          )}

          {(channelStatus.configured || channelStatus.workerOnline) && (
            <button
              type="button"
              onClick={() => setShowChannelModal(true)}
              className={`flex w-full items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-center text-sm font-bold shadow-xs transition-colors ${
                channelStatus.workerOnline
                  ? "border-emerald-300 bg-emerald-50 text-emerald-950 hover:bg-emerald-100"
                  : "border-amber-200 bg-amber-50/80 text-amber-950 hover:bg-amber-100"
              }`}
            >
              <Radio
                className={`h-4 w-4 shrink-0 ${
                  channelStatus.workerOnline
                    ? "text-emerald-700"
                    : "text-amber-700"
                }`}
              />
              <span>Post to WhatsApp Channel &amp; Forward</span>
              {!channelStatus.workerOnline && (
                <span className="shrink-0 rounded-full bg-amber-200/80 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                  Reconnecting
                </span>
              )}
            </button>
          )}

          {/* Primary SEND TO WHATSAPP */}
          <button
            type="button"
            onClick={() => setShowSendDrawer((s) => !s)}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-5 py-3 text-sm font-bold text-[#075E54] shadow-xs transition-colors hover:bg-[#1FB858]"
          >
            <Send className="h-4 w-4" />
            {t.sendWhatsAppBtn}
          </button>

          {showSendDrawer && caps && (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <p className="text-xs font-semibold text-slate-900">
                {caps.osName} • {caps.browserName}
              </p>
              <p className="text-xs leading-relaxed text-slate-600">
                {caps.nativeBoundarySummary}
              </p>

              <div className="grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={!caps.canShareMp4}
                  onClick={() => void handleNativeShare("mp4")}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 disabled:opacity-45"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  {caps.canShareMp4 ? "Share Video (MP4)" : "Share Unavailable"}
                </button>

                <a
                  href="https://wa.me/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open WhatsApp
                </a>
              </div>

              {shareLog && (
                <div className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs">
                  <p className="font-semibold text-slate-900">
                    {shareLog.label} — {shareLog.status}
                  </p>
                  <p className="mt-1 text-slate-600">
                    {shareLog.whatHappened}
                  </p>
                </div>
              )}

              <Link
                href="/blog/android-ios-whatsapp-native-sticker-handoff-explained"
                className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline"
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
              className="flex min-w-0 items-center justify-between rounded-xl border border-slate-200 bg-white px-2.5 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 sm:px-3"
            >
              <span className="truncate">Video (MP4)</span>
              <span className="ml-1 flex shrink-0 items-center gap-1 text-[10px] font-medium text-slate-500">
                {formatKb(bundle.stickerMp4.size)}
                <Download className="h-3.5 w-3.5 text-slate-600" />
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                downloadBlob(bundle.stickerWebp, "whatsapp-sticker.webp")
              }
              className="flex min-w-0 items-center justify-between rounded-xl border border-slate-200 bg-white px-2.5 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 sm:px-3"
            >
              <span className="truncate">Sticker (WebP)</span>
              <span className="ml-1 flex shrink-0 items-center gap-1 text-[10px] font-medium text-slate-500">
                {formatKb(bundle.stickerWebp.size)}
                <Download className="h-3.5 w-3.5 text-slate-600" />
              </span>
            </button>
          </div>

          {/* Collapsible Extra Files & Technical Details */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60">
            <button
              type="button"
              onClick={() => setShowExtraFiles((v) => !v)}
              aria-expanded={showExtraFiles}
              className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100/70"
            >
              <span className="inline-flex items-center gap-1.5">
                <Package className="h-3.5 w-3.5 text-slate-500" />
                {t.extraFilesBtn}
              </span>
              <ChevronDown
                className={`h-4 w-4 text-slate-500 transition-transform ${
                  showExtraFiles ? "rotate-180" : ""
                }`}
              />
            </button>

            {showExtraFiles && (
              <div className="space-y-2 border-t border-slate-200 p-3">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => downloadBlob(bundle.audioOgg, "audio.ogg")}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <span>audio.ogg</span>
                    <span className="text-slate-500">
                      {formatKb(bundle.audioOgg.size)}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadBlob(bundle.audioMp3, "audio.mp3")}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <span>audio.mp3</span>
                    <span className="text-slate-500">
                      {formatKb(bundle.audioMp3.size)}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadBlob(bundle.coverJpg, "cover.jpg")}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <span>cover.jpg</span>
                    <span className="text-slate-500">
                      {formatKb(bundle.coverJpg.size)}
                    </span>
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
                      className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <span>EXIF WebP</span>
                      <span className="text-slate-500">
                        {formatKb(bundle.stickerWebpExperimental.size)}
                      </span>
                    </button>
                  )}
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-2 text-[10px] text-slate-600">
                  <div className="flex items-center gap-1 font-semibold text-slate-800">
                    <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                    WebP ({bundle.webpFpsUsed}fps, Q{bundle.webpQualityUsed}) •
                    EXIF 0x5741:{" "}
                    {bundle.metadataVerified ? "Verified" : "Partial"}
                  </div>
                  <p className="mt-0.5 truncate font-mono text-slate-500">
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
          defaultTitle={
            settings.packName && settings.packName !== "My Sound Stickers"
              ? settings.packName
              : settings.caption || "My Sound Sticker"
          }
          defaultEmojis={settings.emojis}
          onStatusUpdate={(nextStatus) =>
            setChannelStatus({
              configured: nextStatus.configured,
              workerOnline: nextStatus.workerOnline,
              channelUrl: nextStatus.channelUrl,
            })
          }
          onClose={() => setShowChannelModal(false)}
        />
      )}
    </div>
  );
}
