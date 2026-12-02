function normalizeSiteUrl(raw?: string): string {
  const cleaned = (raw || "https://www.whatsappsoundstickers.com")
    .trim()
    .replace(/\/+$/, "");
  // Apex domain 308-redirects to www in production; keep canonicals & sitemaps aligned.
  if (cleaned === "https://whatsappsoundstickers.com") {
    return "https://www.whatsappsoundstickers.com";
  }
  return cleaned;
}

export const SITE_CONFIG = {
  brandName: "SoundStickers Studio",
  shortName: "WhatsApp Sound Stickers",
  tagline: "Make Your Stickers Speak.",
  domain: "www.whatsappsoundstickers.com",
  url: normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL),
  email: "hello@whatsappsoundstickers.com",
  lastUpdatedIso: "2026-12-02",
  description:
    "Independent browser studio for creating WhatsApp sound stickers from images, GIFs, and videos using local FFmpeg WebAssembly and Web Audio synthesis — no account signup required.",
  keywords: [
    "WhatsApp Sound Stickers",
    "Browser Audio Sticker Studio",
    "Animated WebP Sticker Compressor",
    "Add Sound to Stickers",
    "FFmpeg WebAssembly Sticker Editor",
    "48kHz Opus Sticker Audio",
  ],
};

export const NAV_LINKS = [
  { href: "/#studio", label: "Creator" },
  { href: "/#sounds", label: "Sound Library" },
  { href: "/blog", label: "Guides" },
  { href: "/faq", label: "FAQ" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];
