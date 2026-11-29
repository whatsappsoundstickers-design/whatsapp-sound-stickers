export type HandoffOutcomeStatus = "PASS" | "PARTIAL" | "FAIL";

export interface ShareExperimentResult {
  testId: string;
  label: string;
  status: HandoffOutcomeStatus;
  shareSheetInvoked: boolean;
  filesAttempted: Array<{ name: string; type: string; sizeBytes: number }>;
  canShareReturned: boolean;
  whatHappened: string;
  errorMessage?: string;
  timestamp: string;
}

export async function runNativeShareAttempt(params: {
  testId: string;
  label: string;
  files: File[];
  title?: string;
  text?: string;
}): Promise<ShareExperimentResult> {
  const timestamp = new Date().toISOString();
  const filesMeta = params.files.map((f) => ({
    name: f.name,
    type: f.type,
    sizeBytes: f.size,
  }));

  if (typeof navigator === "undefined" || typeof navigator.share !== "function") {
    return {
      testId: params.testId,
      label: params.label,
      status: "FAIL",
      shareSheetInvoked: false,
      filesAttempted: filesMeta,
      canShareReturned: false,
      whatHappened:
        "navigator.share() is unavailable in this browser/context (requires HTTPS + supported mobile/desktop browser).",
      timestamp,
    };
  }

  let canShareReturned = false;
  if (typeof navigator.canShare === "function") {
    try {
      canShareReturned = navigator.canShare({ files: params.files });
    } catch {
      canShareReturned = false;
    }
  }

  if (!canShareReturned) {
    return {
      testId: params.testId,
      label: params.label,
      status: "FAIL",
      shareSheetInvoked: false,
      filesAttempted: filesMeta,
      canShareReturned: false,
      whatHappened: `navigator.canShare() returned false for ${params.files
        .map((f) => `${f.name} (${f.type})`)
        .join(" + ")}. Browser blocks sharing this file combination.`,
      timestamp,
    };
  }

  try {
    await navigator.share({
      files: params.files,
      title: params.title || "WhatsApp Sound Sticker",
      text: params.text || "Created on whatsappsoundstickers.com",
    });

    // IMPORTANT: Even when navigator.share() resolves, Web Share API only transfers raw files
    // and never guarantees WhatsApp converted them into a native sound sticker.
    return {
      testId: params.testId,
      label: params.label,
      status: "PARTIAL",
      shareSheetInvoked: true,
      filesAttempted: filesMeta,
      canShareReturned: true,
      whatHappened:
        "OS Share Sheet completed with the selected file(s). Note: Web Share transfers standard files (MP4 video, WebP image, or OGG audio); confirm below whether WhatsApp actually created a native Sound Sticker.",
      timestamp,
    };
  } catch (err) {
    const isAbort = err instanceof DOMException && err.name === "AbortError";
    return {
      testId: params.testId,
      label: params.label,
      status: isAbort ? "PARTIAL" : "FAIL",
      shareSheetInvoked: isAbort,
      filesAttempted: filesMeta,
      canShareReturned: true,
      whatHappened: isAbort
        ? "OS Share Sheet opened, and the user cancelled/dismissed sharing."
        : "navigator.share() threw an error before completing handoff.",
      errorMessage: err instanceof Error ? err.message : String(err),
      timestamp,
    };
  }
}

export async function generateSyntheticPocFiles(): Promise<{
  webpFile: File;
  oggFile: File;
  mp4File: File;
}> {
  // Minimal valid 1x1 WebP (VP8L lossless)
  const webpBytes = new Uint8Array([
    0x52, 0x49, 0x46, 0x46, 0x1a, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
    0x56, 0x50, 0x38, 0x4c, 0x0d, 0x00, 0x00, 0x00, 0x2f, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
  ]);
  const webpFile = new File([webpBytes], "poc-sticker.webp", {
    type: "image/webp",
  });

  // Minimal OggS header container sample for capability/share testing
  const oggBytes = new Uint8Array([
    0x4f, 0x67, 0x67, 0x53, 0x00, 0x02, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x01, 0x13, 0x4f, 0x70, 0x75, 0x73, 0x48, 0x65, 0x61, 0x64,
    0x01, 0x01, 0x38, 0x01, 0x80, 0xbb, 0x00, 0x00, 0x00, 0x00, 0x00,
  ]);
  const oggFile = new File([oggBytes], "poc-sound.ogg", {
    type: "audio/ogg",
  });

  // Minimal ftyp mp4 probe file (use real exported MP4 in Studio when available)
  const mp4Bytes = new Uint8Array([
    0x00, 0x00, 0x00, 0x14, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d,
    0x00, 0x00, 0x02, 0x00, 0x69, 0x73, 0x6f, 0x6d,
  ]);
  const mp4File = new File([mp4Bytes], "poc-sticker.mp4", {
    type: "video/mp4",
  });

  return { webpFile, oggFile, mp4File };
}
