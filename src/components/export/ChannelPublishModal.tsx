"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  Radio,
  RefreshCw,
  Send,
  X,
} from "lucide-react";
import { ExportBundle } from "@/types/sticker";
import { SOUND_CATEGORIES } from "@/lib/audio/sound-library";
import {
  ChannelPublishRecord,
  getForwardTargetUrl,
} from "@/lib/whatsapp/channel-publisher";

interface ChannelPublishModalProps {
  bundle: ExportBundle;
  defaultTitle: string;
  defaultEmojis: string[];
  onStatusUpdate?: (status: {
    configured: boolean;
    workerOnline: boolean;
    channelUrl: string | null;
  }) => void;
  onClose: () => void;
}

interface ChannelStatusResponse {
  configured: boolean;
  workerOnline: boolean;
  sessionStatus?: string;
  channelUrl: string | null;
  channelName: string;
  message: string;
}

function sanitizeDefaultTitle(raw: string): string {
  const cleaned = raw.trim().slice(0, 60);
  if (
    cleaned.length < 2 ||
    /(https?:\/\/|www\.|\.com\/|\.net\/|\.org\/|t\.me\/|bit\.ly)/i.test(cleaned)
  ) {
    return "My Sound Sticker";
  }
  return cleaned;
}

async function fetchChannelStatusResponse(): Promise<ChannelStatusResponse> {
  try {
    const res = await fetch("/api/channel/status", { cache: "no-store" });
    return (await res.json()) as ChannelStatusResponse;
  } catch {
    return {
      configured: false,
      workerOnline: false,
      channelUrl: null,
      channelName: "WhatsApp Sound Stickers Channel",
      message: "Unable to check Channel publisher status.",
    };
  }
}

export function ChannelPublishModal({
  bundle,
  defaultTitle,
  defaultEmojis,
  onStatusUpdate,
  onClose,
}: ChannelPublishModalProps) {
  const [statusInfo, setStatusInfo] = useState<ChannelStatusResponse | null>(
    null
  );
  const [refreshingStatus, setRefreshingStatus] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [title, setTitle] = useState(() => sanitizeDefaultTitle(defaultTitle));
  const [category, setCategory] = useState("Memes");
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [queued, setQueued] = useState<ChannelPublishRecord | null>(null);
  const [published, setPublished] = useState<ChannelPublishRecord | null>(null);
  const queuedJobId = queued?.jobId;
  const onStatusUpdateRef = useRef(onStatusUpdate);
  useEffect(() => {
    onStatusUpdateRef.current = onStatusUpdate;
  }, [onStatusUpdate]);

  useEffect(() => {
    if (!queuedJobId) return;
    let cancelled = false;
    const jobId = queuedJobId;

    const timer = setInterval(async () => {
      try {
        const res = await fetch(
          `/api/channel/status?jobId=${encodeURIComponent(jobId)}`,
          { cache: "no-store" }
        );
        const json = (await res.json().catch(() => ({}))) as Partial<
          ChannelPublishRecord & { error?: string }
        >;
        if (cancelled) return;
        if (!res.ok || json.state === "failed") {
          setError(json.error || "Queued Channel publish failed.");
          setQueued(null);
          return;
        }
        if (json.state === "published") {
          setPublished(json as ChannelPublishRecord);
          setQueued(null);
          return;
        }
        setQueued((prev) =>
          prev
            ? {
                ...prev,
                position: json.position ?? prev.position,
                etaSeconds: json.etaSeconds ?? prev.etaSeconds,
              }
            : null
        );
      } catch {
        // Keep polling on transient network blips
      }
    }, 2500);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [queuedJobId]);

  const applyStatusUpdate = (json: ChannelStatusResponse) => {
    setStatusInfo(json);
    onStatusUpdateRef.current?.({
      configured: Boolean(json.configured),
      workerOnline: Boolean(json.workerOnline),
      channelUrl: json.channelUrl ?? null,
    });
  };

  useEffect(() => {
    let active = true;
    void fetchChannelStatusResponse().then((json) => {
      if (!active) return;
      setStatusInfo(json);
      onStatusUpdateRef.current?.({
        configured: Boolean(json.configured),
        workerOnline: Boolean(json.workerOnline),
        channelUrl: json.channelUrl ?? null,
      });
    });
    return () => {
      active = false;
    };
  }, []);

  const handleRefreshStatus = async () => {
    setRefreshingStatus(true);
    try {
      const json = await fetchChannelStatusResponse();
      applyStatusUpdate(json);
    } finally {
      setRefreshingStatus(false);
    }
  };

  const handleCopyChannelUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!consent) {
      setError(
        "Please confirm consent to publish this sticker to the public WhatsApp Channel."
      );
      return;
    }

    setSubmitting(true);
    try {
      const form = new FormData();
      form.append("title", title.trim());
      form.append("category", category);
      form.append("emojis", JSON.stringify(defaultEmojis));
      form.append("durationSec", String(bundle.durationSec));
      form.append("channelConsent", "true");
      form.append(
        "webp",
        bundle.stickerWebpExperimental || bundle.stickerWebp,
        "sticker.webp"
      );
      form.append("ogg", bundle.audioOgg, "audio.ogg");

      const res = await fetch("/api/channel/publish", {
        method: "POST",
        body: form,
      });
      const json = (await res.json()) as Partial<ChannelPublishRecord> & {
        error?: string;
      };
      if (!res.ok) {
        if (res.status === 503) {
          void fetchChannelStatusResponse().then(applyStatusUpdate);
        }
        throw new Error(json.error || `Publish failed (HTTP ${res.status})`);
      }
      if (json.state === "queued" && json.jobId) {
        setQueued(json as ChannelPublishRecord);
      } else {
        setPublished(json as ChannelPublishRecord);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to publish to WhatsApp Channel."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Post to WhatsApp Channel and Forward"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[90] flex items-center justify-center bg-[#17172D]/65 p-4 backdrop-blur-xs"
    >
      <div className="neo-card relative max-h-[90vh] w-full max-w-lg overflow-y-auto bg-[#FFF9EC] p-5 sm:p-6">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#17172D] bg-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#17172D] bg-[#25D366]">
            <Radio className="h-4 w-4 text-[#17172D]" />
          </span>
          <h3 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
            Post to WhatsApp Channel & Forward
          </h3>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-[#17172D]/80">
          This optional method posts your sticker to our public operator
          WhatsApp Channel so you can open WhatsApp and forward it to any chat
          without linking your own WhatsApp account.
        </p>

        {/* Live worker status badge */}
        <div className="mt-3 rounded-xl border-2 border-[#17172D] bg-white p-3 text-xs">
          {!statusInfo ? (
            <span className="font-semibold text-[#17172D]/70">
              Checking Channel worker status...
            </span>
          ) : (
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  {statusInfo.workerOnline ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#075E54]" />
                  ) : (
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
                  )}
                  <div>
                    <p className="font-extrabold text-[#17172D]">
                      {statusInfo.channelName} —{" "}
                      {statusInfo.workerOnline
                        ? "Online"
                        : statusInfo.configured
                          ? "Reconnecting / Offline"
                          : "Not Configured"}
                    </p>
                    <p className="mt-0.5 text-[#17172D]/75">
                      {statusInfo.message}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void handleRefreshStatus()}
                  disabled={refreshingStatus}
                  aria-label="Refresh Channel worker status"
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#17172D]/20 bg-[#FFF9EC] px-2 py-1 text-[11px] font-bold text-[#17172D] hover:bg-[#FFE8A3]"
                >
                  <RefreshCw
                    className={`h-3 w-3 ${refreshingStatus ? "animate-spin" : ""}`}
                  />
                  Refresh
                </button>
              </div>

              {!statusInfo.workerOnline && statusInfo.channelUrl && (
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#17172D]/10 pt-2">
                  <span className="text-[11px] font-semibold text-[#17172D]/75">
                    You can still browse and forward existing sound stickers in our WhatsApp Channel:
                  </span>
                  <a
                    href={statusInfo.channelUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#17172D] bg-[#25D366] px-3 py-1.5 text-[11px] font-extrabold text-[#17172D] hover:bg-[#1fc15b]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Open Official WhatsApp Channel
                  </a>
                </div>
              )}
            </div>
          )}
        </div>

        {published ? (
          (() => {
            const forwardUrl = getForwardTargetUrl(published);
            return (
              <div className="mt-4 space-y-3 rounded-2xl border-2 border-[#17172D] bg-[#A8E6C2]/50 p-4 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#075E54]" />
                <p className="font-[var(--font-display)] text-lg font-extrabold text-[#17172D]">
                  {published.alreadyPublished
                    ? "Sticker Already in Channel!"
                    : "Posted to WhatsApp Channel!"}
                </p>
                <p className="text-xs font-semibold text-[#17172D]/85">
                  Open our WhatsApp Channel — your sticker is at the bottom of
                  the feed. Tap <strong>Forward</strong> on it to send with
                  sound to any chat or Favorites.
                </p>
                {forwardUrl && (
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                    <a
                      href={forwardUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="neo-btn inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-2.5 text-sm text-[#17172D]"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Open in Channel & Forward
                    </a>
                    <button
                      type="button"
                      onClick={() => void handleCopyChannelUrl(forwardUrl)}
                      className="neo-btn inline-flex items-center justify-center gap-1.5 rounded-xl bg-white px-3.5 py-2.5 text-xs text-[#17172D]"
                    >
                      {copiedLink ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#075E54]" />
                          Copied Link
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy Channel Link
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            );
          })()
        ) : queued ? (
          <div className="mt-4 space-y-3 rounded-2xl border-2 border-[#17172D] bg-[#FFD43B]/35 p-4 text-center">
            <Loader2 className="mx-auto h-9 w-9 animate-spin text-[#17172D]" />
            <p className="font-[var(--font-display)] text-lg font-extrabold text-[#17172D]">
              In Channel Queue
              {queued.position ? ` (#${queued.position})` : ""}
            </p>
            <p className="text-xs font-semibold text-[#17172D]/85">
              Publishing is paced automatically to protect our WhatsApp Channel.
              {queued.etaSeconds
                ? ` Estimated wait: ~${queued.etaSeconds}s.`
                : " Finishing shortly..."}
            </p>
          </div>
        ) : (
          <form
            onSubmit={(e) => void handlePublish(e)}
            className="mt-4 space-y-3"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-extrabold text-[#17172D]">
                  Sticker Title
                </span>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={60}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border-2 border-[#17172D] bg-white px-3 py-2 text-sm font-semibold"
                />
              </label>

              <label className="block">
                <span className="text-xs font-extrabold text-[#17172D]">
                  Category
                </span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1 w-full rounded-xl border-2 border-[#17172D] bg-white px-3 py-2 text-sm font-semibold"
                >
                  {SOUND_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="flex items-start gap-2.5 rounded-xl border-2 border-[#17172D] bg-white p-3 text-xs font-semibold text-[#17172D]">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#075E54]"
              />
              <span>
                I consent to publish this sticker publicly in the WhatsApp
                Channel and confirm it is family-friendly, contains no
                copyrighted third-party material, and follows community safety
                guidelines.
              </span>
            </label>

            {error && (
              <p className="rounded-xl border-2 border-[#17172D] bg-[#F45C9A]/20 p-2.5 text-xs font-bold text-[#17172D]">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="neo-btn rounded-xl bg-white px-4 py-2.5 text-xs text-[#17172D]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || !statusInfo?.workerOnline}
                className="neo-btn inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-5 py-2.5 text-xs text-[#17172D] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Publishing...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Post to Channel
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );

  if (typeof document === "undefined") return null;
  return createPortal(modalContent, document.body);
}
