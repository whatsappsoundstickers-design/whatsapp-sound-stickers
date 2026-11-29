export interface FaqEntry {
  question: string;
  answer: string;
}

export interface BlogArticle {
  slug: string;
  title: string;
  description: string;
  publishedAt: string;
  readTime: string;
  category: string;
  sections: Array<{ heading: string; paragraphs: string[] }>;
}

export const FAQ_ITEMS: FaqEntry[] = [
  {
    question: "How do I create a WhatsApp sound sticker in my browser?",
    answer:
      "Pick or drop an image, GIF, or short video in Step 1, choose a sound preset, upload audio, or record your voice in Step 2, trim the timing (0.4 to 10 seconds) in Step 3, preview the synced result, and export WhatsApp-ready MP4, WebP, and OGG files directly on your device.",
  },
  {
    question: "Can a website send a native WhatsApp sound sticker directly to WhatsApp?",
    answer:
      "Not automatically. Modern mobile browsers cannot access Android's ContentProvider sticker pack Intent or iOS's custom UIPasteboard UTI ('net.whatsapp.third-party.sticker-pack'). A website can hand off 512×512 MP4 or WebP files via the OS Web Share sheet, or export files for manual import inside WhatsApp's built-in sticker creator.",
  },
  {
    question: "Why do some stickers support 10 seconds while others support 5 seconds?",
    answer:
      "Static photo-based audio clips and MP4/OGG exports comfortably support up to 10 seconds. However, certain WhatsApp animated sticker pipelines enforce tighter file-size and duration limits (around 5 seconds and under 950 KB for animated WebP). Our studio lets you export 0.4–10s without silently cutting your audio.",
  },
  {
    question: "Are my photos, videos, or voice recordings uploaded to a server?",
    answer:
      "No. All image resizing, GIF/video trimming, Web Audio voice effects, and FFmpeg WebAssembly encoding run 100% locally in your browser. Media is only uploaded if you explicitly choose to publish a creation to the moderated Community Gallery.",
  },
  {
    question: "What formats does WhatsApp Sound Stickers export?",
    answer:
      "Every export bundle produces five synchronized files: cover.jpg (512×512), audio.mp3 (44.1 kHz stereo), audio.ogg (48 kHz mono Opus), sticker.mp4 (512×512 H.264/AAC), and adaptive sticker.webp (512×512 animated WebP targeted at 950 KB or less).",
  },
  {
    question: "Does it work on iPhone Safari, Android Chrome, and Desktop?",
    answer:
      "Yes. Because we use single-threaded FFmpeg WebAssembly with same-origin Blob worker loading and Web Audio API, the studio runs in Chrome, Edge, Safari on iPhone, and Android Chrome without requiring any app install or QR code pairing.",
  },
];

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    slug: "how-to-make-whatsapp-sound-stickers-browser",
    title: "How to Make WhatsApp Sound Stickers Directly in Your Browser",
    description:
      "Step-by-step guide to turning photos, GIFs, and short clips into synchronized 512×512 WhatsApp sound stickers using browser-based FFmpeg WebAssembly.",
    publishedAt: "2026-11-15",
    readTime: "5 min read",
    category: "Tutorial",
    sections: [
      {
        heading: "Why browser-based creation beats sketchy apps",
        paragraphs: [
          "Most sticker apps demand full camera roll permissions, force account sign-ups, or upload your personal videos to unknown servers. Modern browsers already include HTML5 Canvas, Web Audio API, MediaRecorder, and WebAssembly — everything needed to edit and encode stickers locally.",
          "With WhatsApp Sound Stickers, your photo, GIF, or MP4 stays on your phone or laptop while FFmpeg WebAssembly packages synchronized 512×512 visuals and 48 kHz Opus audio.",
        ],
      },
      {
        heading: "Choosing between 5-second and 10-second clips",
        paragraphs: [
          "Reaction timing matters. Quick punchlines like Ba-Dum-Tss or Bruh work best between 1.5 and 3 seconds, keeping animated WebP files lightweight under 950 KB. Longer voice reactions up to 10 seconds work smoothly in MP4 and OGG formats.",
        ],
      },
    ],
  },
  {
    slug: "android-ios-whatsapp-native-sticker-handoff-explained",
    title: "Can Websites Send Native Sound Stickers to WhatsApp? (Android & iOS Technical Breakdown)",
    description:
      "An honest engineering look at Web Share API, Android ContentProvider, iOS UIPasteboard, and why pure websites use hybrid handoff workflows.",
    publishedAt: "2026-11-20",
    readTime: "7 min read",
    category: "Engineering",
    sections: [
      {
        heading: "What WhatsApp native sticker packs actually require",
        paragraphs: [
          "According to the official WhatsApp/stickers specification, Android apps expose a local ContentProvider URI and launch a specific Intent against com.whatsapp. On iOS, native apps write pack JSON and WebP binaries into UIPasteboard under the custom UTI 'net.whatsapp.third-party.sticker-pack' before opening whatsapp://stickerPack.",
        ],
      },
      {
        heading: "What browsers can and cannot do today",
        paragraphs: [
          "Websites cannot register an Android ContentProvider or write arbitrary custom UTIs to the iOS pasteboard. Using navigator.share() with File objects lets mobile browsers pass MP4 or WebP files to the OS share sheet, while our /native-handoff-test POC lets developers and users verify exact browser behavior transparently.",
        ],
      },
    ],
  },
  {
    slug: "adaptive-webp-compression-for-whatsapp-stickers",
    title: "Keeping Animated WebP Stickers Under 950 KB Without Ruining Quality",
    description:
      "How adaptive frame rate tiers (12, 10, 8, and 6 FPS) and hybrid video seeking keep animated stickers crisp and synchronized.",
    publishedAt: "2026-11-25",
    readTime: "4 min read",
    category: "Optimization",
    sections: [
      {
        heading: "Adaptive FPS and quality ladder",
        paragraphs: [
          "Animated WebP files can balloon past 2 MB if encoded blindly at 30 FPS. By stepping down gracefully from 12 FPS (Q55) to 10 FPS (Q42), 8 FPS (Q32), and 6 FPS (Q25), most stickers stay crisp and well under WhatsApp's strict sticker size budget.",
        ],
      },
      {
        heading: "Hybrid seeking eliminates audio/video drift",
        paragraphs: [
          "Seeking far into an MP4 file solely with post-input -ss can stall WebAssembly decoders, while fast pre-input seeking alone can land on an earlier keyframe. Combining preSeekSec before input with fineSeek after input and setpts=PTS-STARTPTS locks frame 1 to sample 1.",
        ],
      },
    ],
  },
];
