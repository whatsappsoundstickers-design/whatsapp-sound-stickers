export interface DeepLinkMethod {
  id: string;
  label: string;
  url: string;
  platformNote: string;
  canAttachBinarySticker: boolean;
  technicalTruth: string;
}

export function getWhatsAppDeepLinks(prefillText?: string): DeepLinkMethod[] {
  const textParam = prefillText
    ? `?text=${encodeURIComponent(prefillText)}`
    : "";

  return [
    {
      id: "wa-me",
      label: "Open WhatsApp (wa.me Universal Link)",
      url: `https://wa.me/${textParam}`,
      platformNote: "Android, iOS, and Desktop (prompts installed app or WhatsApp Web).",
      canAttachBinarySticker: false,
      technicalTruth:
        "Opens WhatsApp chat picker or conversation with optional prefilled text only. Does NOT accept WebP, OGG, or MP4 media attachments.",
    },
    {
      id: "whatsapp-send-scheme",
      label: "Open WhatsApp (whatsapp://send)",
      url: `whatsapp://send${textParam}`,
      platformNote: "Android & iOS when WhatsApp is installed.",
      canAttachBinarySticker: false,
      technicalTruth:
        "Custom URL scheme documented for text sharing only. Cannot carry local File/Blob sticker or audio payloads.",
    },
    {
      id: "whatsapp-sticker-pack-ios",
      label: "Test iOS Sticker Pack Scheme (whatsapp://stickerPack)",
      url: "whatsapp://stickerPack",
      platformNote: "iOS only (WhatsApp/stickers official spec).",
      canAttachBinarySticker: false,
      technicalTruth:
        "Documented in github.com/WhatsApp/stickers: WhatsApp reads pack JSON + WebP binaries from UIPasteboard type 'net.whatsapp.third-party.sticker-pack'. Safari/web JS cannot write custom UTI pasteboard payloads, so opening this from a website results in WhatsApp finding no valid pasteboard pack.",
    },
    {
      id: "android-intent-send",
      label: "Test Android Intent Link (com.whatsapp)",
      url: "intent://send#Intent;scheme=whatsapp;package=com.whatsapp;end",
      platformNote: "Android Chrome only.",
      canAttachBinarySticker: false,
      technicalTruth:
        "Opens the installed com.whatsapp package on Android, but browser intent:// URIs cannot register an Android ContentProvider authority required by WhatsApp's ENABLE_THIRD_PARTY_STICKER_PACK action.",
    },
  ];
}

export const NATIVE_HANDOFF_RESEARCH_MATRIX = [
  {
    mechanism: "Web Share API (navigator.share with File)",
    android: "Supported in Chrome/Edge/Samsung for MP4, WebP, OGG (subject to MIME support).",
    ios: "Supported in Safari 15+ for single/multiple files via iOS Share Sheet.",
    deliversNativeSoundSticker: false,
    outcome: "PARTIAL",
    limitation:
      "Transfers standalone media files. WhatsApp receives MP4 as a video/GIF or WebP/OGG as separate files/documents, NOT as a unified tap-to-play Sound Sticker.",
  },
  {
    mechanism: "iOS UIPasteboard + whatsapp://stickerPack",
    android: "N/A (iOS only).",
    ios: "Native app only. Browser JS blocked from writing 'net.whatsapp.third-party.sticker-pack' UTI.",
    deliversNativeSoundSticker: false,
    outcome: "FAIL",
    limitation:
      "Web Clipboard API only permits standard MIME types (text/plain, text/html, image/png). Custom UTI pasteboards are inaccessible from websites.",
  },
  {
    mechanism: "Android ContentProvider + Sticker Pack Intent",
    android: "Native app only. Requires AndroidManifest <provider> exporting sticker assets & metadata.",
    ios: "N/A (Android only).",
    deliversNativeSoundSticker: false,
    outcome: "FAIL",
    limitation:
      "A website cannot declare or serve an Android ContentProvider URI (content://) inside the OS package manager.",
  },
  {
    mechanism: "wa.me / whatsapp://send Deep Links",
    android: "Opens installed WhatsApp app.",
    ios: "Opens installed WhatsApp app.",
    deliversNativeSoundSticker: false,
    outcome: "PARTIAL",
    limitation:
      "Only opens WhatsApp with optional text. No media, WebP, or OGG attachment parameters exist in public URL schemes.",
  },
  {
    mechanism: "WhatsApp Beta / Built-in Sticker Creator (Manual Import)",
    android: "User saves MP4 or WebP + audio and imports via WhatsApp's in-app sticker tool where rolled out.",
    ios: "User saves MP4/photo to Camera Roll and imports inside WhatsApp's in-app sticker creator.",
    deliversNativeSoundSticker: false,
    outcome: "PARTIAL",
    limitation:
      "Requires manual user step inside WhatsApp; website provides cleanly formatted 512×512 MP4, WebP, JPG, and OGG/MP3 exports.",
  },
] as const;
