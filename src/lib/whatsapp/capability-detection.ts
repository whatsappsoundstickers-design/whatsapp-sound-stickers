export type PlatformKind = "android" | "ios" | "desktop" | "unknown";

export interface DeviceCapabilityReport {
  platform: PlatformKind;
  osName: string;
  browserName: string;
  userAgent: string;
  isSecureContext: boolean;
  hasNavigatorShare: boolean;
  hasNavigatorCanShare: boolean;
  canShareWebp: boolean;
  canShareOgg: boolean;
  canShareWebpAndOgg: boolean;
  canShareMp4: boolean;
  hasClipboardWrite: boolean;
  hasClipboardItem: boolean;
  hasMediaRecorder: boolean;
  recommendedPrimaryHandoff:
    | "web-share-mp4"
    | "web-share-webp"
    | "manual-download";
  nativeBoundarySummary: string;
}

function safeCanShare(files: File[]): boolean {
  if (
    typeof navigator === "undefined" ||
    typeof navigator.canShare !== "function"
  ) {
    return false;
  }
  try {
    return navigator.canShare({ files });
  } catch {
    return false;
  }
}

export function detectDeviceCapabilities(): DeviceCapabilityReport {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return {
      platform: "unknown",
      osName: "Server",
      browserName: "SSR",
      userAgent: "",
      isSecureContext: false,
      hasNavigatorShare: false,
      hasNavigatorCanShare: false,
      canShareWebp: false,
      canShareOgg: false,
      canShareWebpAndOgg: false,
      canShareMp4: false,
      hasClipboardWrite: false,
      hasClipboardItem: false,
      hasMediaRecorder: false,
      recommendedPrimaryHandoff: "manual-download",
      nativeBoundarySummary: "Capabilities are detected in the client browser.",
    };
  }

  const ua = navigator.userAgent || "";
  const isAndroid = /Android/i.test(ua);
  const isIOS =
    /iPhone|iPad|iPod/i.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  const platform: PlatformKind = isAndroid
    ? "android"
    : isIOS
    ? "ios"
    : "desktop";

  let osName = "Desktop OS";
  if (isAndroid) osName = "Android";
  else if (isIOS) osName = "iOS / iPadOS";
  else if (/Windows/i.test(ua)) osName = "Windows";
  else if (/Mac OS X/i.test(ua)) osName = "macOS";
  else if (/Linux/i.test(ua)) osName = "Linux";

  let browserName = "Unknown Browser";
  if (/Edg\//i.test(ua)) browserName = "Microsoft Edge";
  else if (/SamsungBrowser/i.test(ua)) browserName = "Samsung Internet";
  else if (/CriOS|Chrome/i.test(ua) && !/Edg\//i.test(ua))
    browserName = isIOS ? "Chrome on iOS (WebKit)" : "Google Chrome";
  else if (/Firefox|FxiOS/i.test(ua)) browserName = "Firefox";
  else if (/Safari/i.test(ua)) browserName = "Safari";

  const hasNavigatorShare = typeof navigator.share === "function";
  const hasNavigatorCanShare = typeof navigator.canShare === "function";

  const dummyWebp = new File([new Uint8Array([0x52, 0x49, 0x46, 0x46])], "test.webp", {
    type: "image/webp",
  });
  const dummyOgg = new File([new Uint8Array([0x4f, 0x67, 0x67, 0x53])], "test.ogg", {
    type: "audio/ogg",
  });
  const dummyMp4 = new File([new Uint8Array([0x00, 0x00, 0x00, 0x18])], "test.mp4", {
    type: "video/mp4",
  });

  const canShareWebp = hasNavigatorShare && safeCanShare([dummyWebp]);
  const canShareOgg = hasNavigatorShare && safeCanShare([dummyOgg]);
  const canShareWebpAndOgg =
    hasNavigatorShare && safeCanShare([dummyWebp, dummyOgg]);
  const canShareMp4 = hasNavigatorShare && safeCanShare([dummyMp4]);

  const hasClipboardWrite = Boolean(
    navigator.clipboard && typeof navigator.clipboard.write === "function"
  );
  const hasClipboardItem = typeof ClipboardItem !== "undefined";
  const hasMediaRecorder = typeof MediaRecorder !== "undefined";

  let recommendedPrimaryHandoff: DeviceCapabilityReport["recommendedPrimaryHandoff"] =
    "manual-download";
  if (canShareMp4) {
    recommendedPrimaryHandoff = "web-share-mp4";
  } else if (canShareWebp) {
    recommendedPrimaryHandoff = "web-share-webp";
  }

  let nativeBoundarySummary =
    "Desktop browsers do not expose WhatsApp native sticker pack import APIs. Download MP4/WebP/OGG files directly.";
  if (isAndroid) {
    nativeBoundarySummary =
      "Android WhatsApp imports third-party sticker packs via an installed app's ContentProvider + Intent (com.whatsapp). Websites cannot host a ContentProvider; Web Share API only transfers standard files (e.g., MP4 video or separate WebP/OGG files), not a paired native sound-sticker message.";
  } else if (isIOS) {
    nativeBoundarySummary =
      "iOS WhatsApp imports third-party sticker packs via UIPasteboard UTI 'net.whatsapp.third-party.sticker-pack' + whatsapp://stickerPack. Safari cannot write custom UTI pasteboards; Web Share API only sends standard files to the iOS share sheet.";
  }

  return {
    platform,
    osName,
    browserName,
    userAgent: ua,
    isSecureContext: window.isSecureContext,
    hasNavigatorShare,
    hasNavigatorCanShare,
    canShareWebp,
    canShareOgg,
    canShareWebpAndOgg,
    canShareMp4,
    hasClipboardWrite,
    hasClipboardItem,
    hasMediaRecorder,
    recommendedPrimaryHandoff,
    nativeBoundarySummary,
  };
}
