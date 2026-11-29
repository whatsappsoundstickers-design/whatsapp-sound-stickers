import type { Metadata } from "next";
import Link from "next/link";
import { EditorialPage } from "@/components/seo/EditorialPage";
import { SITE_CONFIG } from "@/lib/seo/site-config";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn how whatsappsoundstickers.com processes images, GIFs, video, and audio locally in your browser.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <EditorialPage
      badge="About"
      title="About WhatsApp Sound Stickers"
      subtitle="Privacy-first, browser-native sound sticker creation with honest platform compatibility."
    >
      <p>
        <strong>{SITE_CONFIG.brandName}</strong> ({SITE_CONFIG.domain}) is a
        free web studio built for meme creators, WhatsApp communities, and
        everyday users who want to pair photos, GIFs, and short clips with
        expressive sound effects or voice recordings.
      </p>
      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        Local Browser Processing by Design
      </h2>
      <p>
        Unlike mobile apps or upload-heavy web tools, our creator runs HTML5
        Canvas, Web Audio API, MediaRecorder, and FFmpeg WebAssembly directly
        inside your browser tab. Your private photos, videos, and recordings are
        never uploaded automatically.
      </p>
      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        Transparent Research & No Fake Promises
      </h2>
      <p>
        We maintain an open{" "}
        <Link
          href="/native-handoff-test"
          className="font-bold text-[#3155E8] underline"
        >
          Native Handoff Proof-of-Concept
        </Link>{" "}
        documenting exactly what current Android, iOS, and desktop browsers
        support when sharing media toward WhatsApp.
      </p>
    </EditorialPage>
  );
}
