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
  shortName: "SoundStickers Studio",
  tagline: "Audio Sticker Maker for WhatsApp",
  domain: "www.whatsappsoundstickers.com",
  url: normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL),
  email: "whatsappsoundstickers@gmail.com",
  lastUpdatedIso: "2026-12-08",
  author: {
    name: "Mohamed Rifky",
    role: "Founder & Lead Developer, SoundStickers Studio",
    bio: "Independent web developer specializing in client-side FFmpeg WebAssembly, Web Audio synthesis, and privacy-first browser media utilities.",
  },
  description:
    "Create audio stickers for WhatsApp from photos, GIFs, and videos locally in your browser with FFmpeg WebAssembly and Web Audio — zero login or signup.",
  keywords: [
    "SoundStickers Studio",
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
