"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  FlaskConical,
  Play,
  Share2,
  XCircle,
} from "lucide-react";
import {
  DeviceCapabilityReport,
  detectDeviceCapabilities,
} from "@/lib/whatsapp/capability-detection";
import {
  NATIVE_HANDOFF_RESEARCH_MATRIX,
  getWhatsAppDeepLinks,
} from "@/lib/whatsapp/deep-links";
import {
  HandoffOutcomeStatus,
  ShareExperimentResult,
  generateSyntheticPocFiles,
  runNativeShareAttempt,
} from "@/lib/whatsapp/native-share";
import {
  WebpExifVerificationResult,
  computeBase64Sha256,
  injectWhatsAppWebpExif,
  verifyWhatsAppWebpExif,
} from "@/lib/experimental/webp-exif";
import { synthesizePresetWav } from "@/lib/audio/synth-engine";

interface LoggedExperiment extends ShareExperimentResult {
  whatsappOpened: boolean | null;
  soundPlayed: boolean | null;
  stickerAnimated: boolean | null;
  genuineSoundSticker: boolean | null;
}

function StatusBadge({ status }: { status: HandoffOutcomeStatus }) {
  const styles =
    status === "PASS"
      ? "bg-[#A8E6C2] text-[#17172D]"
      : status === "PARTIAL"
      ? "bg-[#FFD43B] text-[#17172D]"
      : "bg-[#F45C9A] text-white";
  return (
    <span
      className={`inline-flex items-center rounded-full border-2 border-[#17172D] px-2.5 py-0.5 text-xs font-extrabold ${styles}`}
    >
      {status}
    </span>
  );
}

export function NativeHandoffLab() {
  const [caps, setCaps] = useState<DeviceCapabilityReport | null>(null);
  const [logs, setLogs] = useState<LoggedExperiment[]>([]);
  const [exifReport, setExifReport] =
    useState<WebpExifVerificationResult | null>(null);
  const [clipboardResult, setClipboardResult] = useState<string | null>(null);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      setCaps(detectDeviceCapabilities());
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const appendLog = (res: ShareExperimentResult) => {
    setLogs((prev) => [
      {
        ...res,
        whatsappOpened: null,
        soundPlayed: null,
        stickerAnimated: null,
        genuineSoundSticker: null,
      },
      ...prev,
    ]);
  };

  const updateTesterChecklist = (
    idx: number,
    field:
      | "whatsappOpened"
      | "soundPlayed"
      | "stickerAnimated"
      | "genuineSoundSticker",
    val: boolean
  ) => {
    setLogs((prev) =>
      prev.map((item, i) => {
        if (i !== idx) return item;
        const next = { ...item, [field]: val };
        // Strict POC Pass Criteria: ONLY PASS if WhatsApp opened, sound played, sticker animated, AND message is a genuine native sound sticker
        if (
          next.whatsappOpened === true &&
          next.soundPlayed === true &&
          next.stickerAnimated === true &&
          next.genuineSoundSticker === true
        ) {
          next.status = "PASS";
        } else if (next.shareSheetInvoked) {
          next.status = "PARTIAL";
        }
        return next;
      })
    );
  };

  const runShareTest = async (
    kind: "webp" | "ogg" | "webp-ogg" | "mp4" | "experimental"
  ) => {
    setRunning(true);
    try {
      const { webpFile, oggFile, mp4File } = await generateSyntheticPocFiles();

      if (kind === "webp") {
        appendLog(
          await runNativeShareAttempt({
            testId: "poc-webp",
            label: "1. Test Share WebP",
            files: [webpFile],
          })
        );
      } else if (kind === "ogg") {
        appendLog(
          await runNativeShareAttempt({
            testId: "poc-ogg",
            label: "2. Test Share OGG",
            files: [oggFile],
          })
        );
      } else if (kind === "webp-ogg") {
        appendLog(
          await runNativeShareAttempt({
            testId: "poc-webp-ogg",
            label: "3. Test Share WebP + OGG",
            files: [webpFile, oggFile],
          })
        );
      } else if (kind === "mp4") {
        appendLog(
          await runNativeShareAttempt({
            testId: "poc-mp4",
            label: "4. Test Share MP4",
            files: [mp4File],
          })
        );
      } else {
        // 6. Experimental Sound Sticker Handoff: inject real EXIF 0x5741 + sound-sha256
        const { blob: wavSample } = await synthesizePresetWav("huh-cat", 1.2);
        const rawOggBytes = new Uint8Array(await oggFile.arrayBuffer());
        const rawWebpBytes = new Uint8Array(await webpFile.arrayBuffer());
        const sha = await computeBase64Sha256(rawOggBytes);

        const injectedBytes = injectWhatsAppWebpExif(rawWebpBytes, {
          "sticker-pack-id": "wss-poc-pack",
          "sticker-pack-name": "WSS Native Handoff POC",
          "sticker-pack-publisher": "whatsappsoundstickers.com",
          emojis: ["🔊", "🧪"],
          "sound-sha256": sha,
        });

        const verification = await verifyWhatsAppWebpExif(
          injectedBytes,
          rawOggBytes
        );
        setExifReport(verification);

        const safeCopy = new Uint8Array(injectedBytes.byteLength);
        safeCopy.set(injectedBytes);
        const expWebpFile = new File(
          [safeCopy.buffer],
          "experimental-sound-sticker.webp",
          { type: "image/webp" }
        );
        const expOggFile = new File([wavSample], "sound-sample.wav", {
          type: "audio/wav",
        });

        appendLog(
          await runNativeShareAttempt({
            testId: "poc-experimental",
            label: "6. Experimental Sound Sticker Handoff (EXIF 0x5741 WebP + OGG)",
            files: [expWebpFile, oggFile || expOggFile],
          })
        );
      }
    } finally {
      setRunning(false);
    }
  };

  const runMetadataValidationOnly = async () => {
    const { webpFile, oggFile } = await generateSyntheticPocFiles();
    const oggBytes = new Uint8Array(await oggFile.arrayBuffer());
    const webpBytes = new Uint8Array(await webpFile.arrayBuffer());
    const sha = await computeBase64Sha256(oggBytes);
    const injected = injectWhatsAppWebpExif(webpBytes, {
      "sticker-pack-id": "wss-poc-verify",
      "sticker-pack-name": "POC Metadata Test",
      "sticker-pack-publisher": "whatsappsoundstickers.com",
      emojis: ["🧪"],
      "sound-sha256": sha,
    });
    const report = await verifyWhatsAppWebpExif(injected, oggBytes);
    setExifReport(report);
  };

  const testClipboardCustomStickerMime = async () => {
    if (
      typeof navigator === "undefined" ||
      !navigator.clipboard ||
      typeof ClipboardItem === "undefined"
    ) {
      setClipboardResult("FAIL: ClipboardItem API unavailable in this browser.");
      return;
    }

    try {
      // Attempt writing custom WhatsApp UTI or WebP to browser clipboard
      const pngCanvas = document.createElement("canvas");
      pngCanvas.width = 64;
      pngCanvas.height = 64;
      const pngBlob = await new Promise<Blob>((res) =>
        pngCanvas.toBlob((b) => res(b!), "image/png")
      );
      await navigator.clipboard.write([
        new ClipboardItem({
          "image/png": pngBlob,
        }),
      ]);

      let customMimeSupported = false;
      try {
        await navigator.clipboard.write([
          new ClipboardItem({
            "net.whatsapp.third-party.sticker-pack": new Blob(["{}"], {
              type: "text/plain",
            }),
          }),
        ]);
        customMimeSupported = true;
      } catch {
        customMimeSupported = false;
      }

      setClipboardResult(
        customMimeSupported
          ? "PARTIAL: Browser allowed custom type write (rare)."
          : "PARTIAL: Standard image/png clipboard works, but browser security policy BLOCKS custom iOS UTI 'net.whatsapp.third-party.sticker-pack' as required by github.com/WhatsApp/stickers."
      );
    } catch (err) {
      setClipboardResult(
        `FAIL: Clipboard write rejected (${
          err instanceof Error ? err.message : String(err)
        }).`
      );
    }
  };

  const deepLinks = getWhatsAppDeepLinks(
    "Testing WhatsApp Sound Stickers website-only handoff POC"
  );

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="neo-card bg-[#3155E8] p-6 text-white sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#17172D] bg-[#FFD43B] px-3 py-1 text-xs font-extrabold text-[#17172D]">
          <FlaskConical className="h-4 w-4" />
          INDEPENDENT RESEARCH & PROOF OF CONCEPT
        </div>
        <h1 className="mt-4 font-[var(--font-display)] text-3xl font-extrabold tracking-tight sm:text-5xl">
          Website-Only Native WhatsApp Sound Sticker Handoff POC
        </h1>
        <p className="mt-3 max-w-3xl text-sm font-medium leading-relaxed text-[#FFF9EC]/90 sm:text-base">
          This diagnostic lab tests whether a pure website (no Android app, no
          iOS app, no browser extension, no QR/Baileys session) can deliver a
          genuine tap-to-play WhatsApp Sound Sticker directly to the installed
          WhatsApp app. Results are recorded honestly as{" "}
          <strong>PASS</strong>, <strong>PARTIAL</strong>, or{" "}
          <strong>FAIL</strong>.
        </p>
      </div>

      {/* Live Capability Matrix */}
      <section className="neo-card bg-white p-5 sm:p-6">
        <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
          1. Live Device & Browser Capability Detection
        </h2>
        {caps ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["Operating System", caps.osName, true],
              ["Browser", caps.browserName, true],
              ["Secure Context (HTTPS)", caps.isSecureContext ? "Yes" : "No", caps.isSecureContext],
              ["Web Share API (navigator.share)", caps.hasNavigatorShare ? "Available" : "Unavailable", caps.hasNavigatorShare],
              ["Share WebP (canShare)", caps.canShareWebp ? "Supported" : "Unsupported", caps.canShareWebp],
              ["Share OGG (canShare)", caps.canShareOgg ? "Supported" : "Unsupported", caps.canShareOgg],
              ["Share WebP + OGG Pair", caps.canShareWebpAndOgg ? "Supported" : "Unsupported", caps.canShareWebpAndOgg],
              ["Share MP4 Video", caps.canShareMp4 ? "Supported" : "Unsupported", caps.canShareMp4],
              ["ClipboardItem API", caps.hasClipboardItem && caps.hasClipboardWrite ? "Available" : "Unavailable", caps.hasClipboardItem && caps.hasClipboardWrite],
            ].map(([label, value, ok]) => (
              <div
                key={String(label)}
                className="flex items-center justify-between rounded-xl border-2 border-[#17172D] bg-[#FFF9EC] px-3.5 py-2.5 text-xs"
              >
                <span className="font-bold text-[#17172D]/80">{label}</span>
                <span
                  className={`inline-flex items-center gap-1 font-extrabold ${
                    ok ? "text-[#075E54]" : "text-[#F45C9A]"
                  }`}
                >
                  {ok ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5" />
                  )}
                  {value}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm">Detecting browser capabilities...</p>
        )}

        {caps && (
          <div className="mt-4 rounded-xl border-2 border-[#17172D] bg-[#FFD43B]/30 p-3.5 text-xs font-semibold text-[#17172D]">
            <strong>Platform Boundary Analysis:</strong>{" "}
            {caps.nativeBoundarySummary}
          </div>
        )}
      </section>

      {/* Interactive POC Buttons */}
      <section className="neo-card bg-white p-5 sm:p-6">
        <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
          2. Run Interactive Handoff Experiments (User-Gesture Triggered)
        </h2>
        <p className="mt-1 text-xs font-medium text-[#17172D]/75">
          Run on Android Chrome or iPhone Safari with WhatsApp installed, then
          verify what WhatsApp actually received below.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <button
            type="button"
            disabled={running}
            onClick={() => void runShareTest("webp")}
            className="neo-btn flex items-center justify-center gap-2 rounded-xl bg-[#FFF9EC] px-4 py-3 text-xs text-[#17172D]"
          >
            <Share2 className="h-4 w-4 text-[#3155E8]" />
            1. Test Share WebP
          </button>

          <button
            type="button"
            disabled={running}
            onClick={() => void runShareTest("ogg")}
            className="neo-btn flex items-center justify-center gap-2 rounded-xl bg-[#FFF9EC] px-4 py-3 text-xs text-[#17172D]"
          >
            <Share2 className="h-4 w-4 text-[#3155E8]" />
            2. Test Share OGG
          </button>

          <button
            type="button"
            disabled={running}
            onClick={() => void runShareTest("webp-ogg")}
            className="neo-btn flex items-center justify-center gap-2 rounded-xl bg-[#FFF9EC] px-4 py-3 text-xs text-[#17172D]"
          >
            <Share2 className="h-4 w-4 text-[#F45C9A]" />
            3. Test Share WebP + OGG
          </button>

          <button
            type="button"
            disabled={running}
            onClick={() => void runShareTest("mp4")}
            className="neo-btn flex items-center justify-center gap-2 rounded-xl bg-[#FFD43B] px-4 py-3 text-xs text-[#17172D]"
          >
            <Share2 className="h-4 w-4" />
            4. Test Share MP4
          </button>

          <a
            href="https://wa.me/"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              appendLog({
                testId: "poc-open-whatsapp",
                label: "5. Open WhatsApp (wa.me)",
                status: "PARTIAL",
                shareSheetInvoked: false,
                filesAttempted: [],
                canShareReturned: false,
                whatHappened:
                  "Opened https://wa.me/ universal link. Opening WhatsApp alone does NOT transfer sticker binaries and is never marked PASS.",
                timestamp: new Date().toISOString(),
              })
            }
            className="neo-btn flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-xs text-[#17172D]"
          >
            <ExternalLink className="h-4 w-4" />
            5. Open WhatsApp
          </a>

          <button
            type="button"
            disabled={running}
            onClick={() => void runShareTest("experimental")}
            className="neo-btn flex items-center justify-center gap-2 rounded-xl bg-[#F45C9A] px-4 py-3 text-xs text-white"
          >
            <FlaskConical className="h-4 w-4" />
            6. Test Experimental Sound Sticker Handoff
          </button>
        </div>

        {/* Additional checks: EXIF Metadata + Clipboard UTI */}
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => void runMetadataValidationOnly()}
            className="neo-btn inline-flex items-center gap-2 rounded-xl bg-[#A8E6C2] px-4 py-2 text-xs text-[#17172D]"
          >
            <Play className="h-3.5 w-3.5" />
            Validate RIFF/VP8X/EXIF 0x5741 + SHA-256 Locally
          </button>

          <button
            type="button"
            onClick={() => void testClipboardCustomStickerMime()}
            className="neo-btn inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs text-[#17172D]"
          >
            <ClipboardCheck className="h-3.5 w-3.5 text-[#3155E8]" />
            Test Clipboard Custom Sticker UTI Restriction
          </button>
        </div>

        {clipboardResult && (
          <div className="mt-3 rounded-xl border-2 border-[#17172D] bg-[#FFF9EC] p-3 text-xs font-bold text-[#17172D]">
            {clipboardResult}
          </div>
        )}

        {exifReport && (
          <div className="mt-4 rounded-2xl border-2 border-[#17172D] bg-[#17172D] p-4 text-xs text-[#FFF9EC]">
            <p className="font-[var(--font-display)] text-sm font-extrabold text-[#FFD43B]">
              WebP EXIF 0x5741 & SHA-256 Verification Report
            </p>
            <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
              <p>Valid RIFF/WEBP: {String(exifReport.validRiffWebp)}</p>
              <p>VP8X EXIF Flag (0x08): {String(exifReport.vp8xExifFlagSet)}</p>
              <p>Dimensions: {exifReport.width}×{exifReport.height}</p>
              <p>EXIF Chunk Count: {exifReport.exifChunkCount}</p>
              <p>TIFF LE 26-byte Header: {String(exifReport.hasTiffLittleEndianHeader)} ({exifReport.headerByteLength}B)</p>
              <p>Tag 0x5741 Found: {String(exifReport.hasWhatsAppTag0x5741)}</p>
              <p>SHA-256 Matches OGG: {String(exifReport.soundSha256MatchesOgg)}</p>
              <p>Chunks: {exifReport.chunks.map((c) => `${c.fourCC}(${c.size}B)`).join(" → ")}</p>
            </div>
            {exifReport.payload && (
              <pre className="mt-3 overflow-x-auto rounded-lg bg-black/40 p-2.5 text-[11px] text-[#A8E6C2]">
                {JSON.stringify(exifReport.payload, null, 2)}
              </pre>
            )}
          </div>
        )}
      </section>

      {/* Experiment Log & Verification Checklist */}
      <section className="neo-card bg-white p-5 sm:p-6">
        <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
          3. Experiment Results & Delivery Verification
        </h2>
        {logs.length === 0 ? (
          <p className="mt-2 text-xs font-medium text-[#17172D]/70">
            No tests run yet in this session. Click any test button above to log
            actual device behaviour.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {logs.map((entry, idx) => (
              <div
                key={`${entry.testId}-${idx}`}
                className="rounded-2xl border-2 border-[#17172D] bg-[#FFF9EC] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-[var(--font-display)] text-sm font-extrabold text-[#17172D]">
                    {entry.label}
                  </h3>
                  <StatusBadge status={entry.status} />
                </div>
                <p className="mt-1.5 text-xs text-[#17172D]/85">
                  {entry.whatHappened}
                </p>
                {entry.filesAttempted.length > 0 && (
                  <p className="mt-1 text-[11px] font-bold text-[#3155E8]">
                    Files:{" "}
                    {entry.filesAttempted
                      .map((f) => `${f.name} (${f.type}, ${f.sizeBytes}B)`)
                      .join(", ")}
                  </p>
                )}

                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#17172D]/20 pt-3 text-[11px] font-bold sm:grid-cols-4">
                  {(
                    [
                      ["whatsappOpened", "WhatsApp opened?"],
                      ["soundPlayed", "Sound played?"],
                      ["stickerAnimated", "Sticker animated?"],
                      ["genuineSoundSticker", "Genuine sound sticker?"],
                    ] as const
                  ).map(([field, prompt]) => (
                    <label key={field} className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={entry[field] === true}
                        onChange={(e) =>
                          updateTesterChecklist(idx, field, e.target.checked)
                        }
                        className="h-4 w-4 accent-[#075E54]"
                      />
                      <span>{prompt}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Deep Links & Native Boundary Matrix */}
      <section className="neo-card bg-white p-5 sm:p-6">
        <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
          4. Deep Links & Native Integration Boundary Research
        </h2>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {deepLinks.map((dl) => (
            <div
              key={dl.id}
              className="rounded-xl border-2 border-[#17172D] bg-[#FFF9EC] p-3.5 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-extrabold text-[#17172D]">{dl.label}</span>
                <a
                  href={dl.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-[#17172D] bg-white px-2.5 py-1 font-extrabold text-[#3155E8]"
                >
                  Launch
                </a>
              </div>
              <p className="mt-1 font-semibold text-[#17172D]/70">
                {dl.platformNote}
              </p>
              <p className="mt-1.5 leading-relaxed text-[#17172D]/85">
                {dl.technicalTruth}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b-2 border-[#17172D] bg-[#FFF3D6]">
                <th className="p-2.5 font-extrabold">Mechanism</th>
                <th className="p-2.5 font-extrabold">Android</th>
                <th className="p-2.5 font-extrabold">iOS</th>
                <th className="p-2.5 font-extrabold">Result</th>
                <th className="p-2.5 font-extrabold">Native Boundary</th>
              </tr>
            </thead>
            <tbody>
              {NATIVE_HANDOFF_RESEARCH_MATRIX.map((row) => (
                <tr key={row.mechanism} className="border-b border-[#17172D]/20">
                  <td className="p-2.5 font-extrabold">{row.mechanism}</td>
                  <td className="p-2.5">{row.android}</td>
                  <td className="p-2.5">{row.ios}</td>
                  <td className="p-2.5">
                    <StatusBadge status={row.outcome} />
                  </td>
                  <td className="p-2.5">{row.limitation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-xl border-2 border-[#17172D] bg-[#FFD43B]/35 p-3.5 text-xs font-semibold text-[#17172D]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            <strong>Technical Conclusion:</strong> Current browser sandboxes on
            Android and iOS do NOT provide websites access to Android{" "}
            <code>ContentProvider</code> sticker pack Intents or iOS custom{" "}
            <code>UIPasteboard</code> UTIs (
            <code>net.whatsapp.third-party.sticker-pack</code>). Therefore, a
            website-only solution achieves <strong>PARTIAL</strong> delivery via
            Web Share API (transferring 512×512 MP4 or standalone WebP/OGG files)
            plus manual import inside WhatsApp, and never claims automatic
            native sound-sticker delivery.
          </span>
        </div>
      </section>
    </div>
  );
}
