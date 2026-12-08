import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    root: process.cwd(),
  },
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      {
        source: "/blog/arabic-whatsapp-sound-stickers-egyptian-moroccan-guide",
        destination: "/blog/how-to-make-whatsapp-sound-stickers-browser",
        permanent: true,
      },
      {
        source: "/blog/sinhala-whatsapp-sound-stickers-maker-share-friends",
        destination: "/blog/how-to-make-whatsapp-sound-stickers-browser",
        permanent: true,
      },
      {
        source: "/blog/tamil-audio-stickers-for-whatsapp-create-share",
        destination: "/blog/how-to-make-whatsapp-sound-stickers-browser",
        permanent: true,
      },
      {
        source: "/blog/whatsapp-sound-stickers-guide-share-fix-no-audio",
        destination: "/blog/how-to-make-whatsapp-sound-stickers-browser",
        permanent: true,
      },
      {
        source: "/blog/whatsapp-channels-for-sound-stickers-share-follow-guide",
        destination: "/blog/android-ios-whatsapp-native-sticker-handoff-explained",
        permanent: true,
      },
      {
        source: "/blog/whatsapp-sound-stickers-on-iphone-ios-vs-android",
        destination: "/blog/android-ios-whatsapp-native-sticker-handoff-explained",
        permanent: true,
      },
      {
        source: "/blog/make-whatsapp-sound-stickers-without-qr-or-whatsapp-login",
        destination: "/blog/how-client-side-ffmpeg-wasm-protects-sticker-privacy",
        permanent: true,
      },
      {
        source: "/blog/funny-voice-filters-and-comedy-sound-packs-for-friend-groups",
        destination: "/blog/recording-custom-voice-reactions-and-sound-filters",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), geolocation=(), microphone=(self)",
          },
        ],
      },
      {
        source: "/ffmpeg/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
