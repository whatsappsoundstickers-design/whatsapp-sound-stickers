import type { Metadata } from "next";
import Link from "next/link";
import { EditorialPage } from "@/components/seo/EditorialPage";
import { SITE_CONFIG } from "@/lib/seo/site-config";

export const metadata: Metadata = {
  title: "About WhatsApp Sound Stickers Studio",
  description:
    "Learn how SoundStickers Studio processes images, GIFs, videos, and synthesized sound effects 100% locally in your browser with honest compatibility guidance.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <EditorialPage
      badge="About Us"
      title={`About ${SITE_CONFIG.shortName}`}
      subtitle="Privacy-first, browser-native audio sticker creation built around transparent engineering."
    >
      <p>
        <strong>{SITE_CONFIG.brandName}</strong> ({SITE_CONFIG.domain}) is an
        independent browser studio and educational documentation hub built for
        everyday chat users, creators, and communities who want to combine
        photos, GIFs, and short clips with custom sound effects or voiceovers
        without downloading invasive mobile apps or creating cloud accounts.
      </p>

      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        1. Why We Built a Local Browser Studio
      </h2>
      <p>
        Many mobile sticker utilities and online media tools require full device
        storage permissions, phone-number login screens, intrusive watermarked
        paywalls, or automatic server uploads of personal photos and recordings.
        Modern browsers already expose every building block needed for serious
        client-side multimedia editing directly inside a single tab.
      </p>
      <p>
        Inside SoundStickers Studio, every processing stage—square cropping,
        caption layout, photo motion transforms, interactive waveform trimming,
        voice pitch/echo filtering, and final multimedia encoding—runs inside
        your browser memory through HTML5 Canvas, Web Audio API, MediaRecorder,
        and single-threaded FFmpeg WebAssembly loaded cleanly from our own
        same-origin static assets. Your personal media never automatically leaves
        your computer or phone.
      </p>

      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        2. Original Procedural Sound Synthesis
      </h2>
      <p>
        Rather than scraping or redistributing copyrighted clips from social
        media or commercial soundboards, every preset inside our built-in 17-item
        Sound Library is generated mathematically on demand using the Web Audio
        API. From comedy rimshots and trombone stings to gaming arpeggios and
        Tamil or Sinhala percussion grooves, sounds synthesize locally into clean
        16-bit PCM WAV waveforms ready to mix with personal photos, custom
        audio uploads, or fresh microphone recordings.
      </p>

      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        3. Honest Engineering &amp; Platform Transparency
      </h2>
      <p>
        Unlike sites that promise magical &ldquo;one-click native sticker pack
        injection&rdquo; from a webpage, we document real mobile operating
        system boundaries openly. Mobile browsers restrict web pages from
        hosting Android <code>ContentProvider</code> sticker URIs or writing
        iOS custom <code>UIPasteboard</code> sticker-pack identifiers. Instead
        of hiding those constraints, we export synchronized multi-format bundles
        (512×512 H.264/AAC MP4, adaptive ≤ 950 KB animated WebP, 48 kHz Opus
        OGG, MP3, and cover JPG) and provide honest OS workflows in our{" "}
        <Link
          href="/blog/android-ios-whatsapp-native-sticker-handoff-explained"
          className="font-bold text-[#3155E8] underline"
        >
          Android &amp; iOS Compatibility Guide
        </Link>
        .
      </p>

      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        4. Editorial Principles, Independence &amp; Support
      </h2>
      <p>
        Our guides and technical references are maintained around real tested
        browser behavior across Chrome, Safari, Firefox, and Edge. Whenever
        codec behavior or WhatsApp limits shift, we update both the adaptive
        encoder parameters and our documentation.
      </p>
      <p>
        {SITE_CONFIG.shortName} operates as an independent web publication and
        utility and is not affiliated with, sponsored by, endorsed by, or
        connected to WhatsApp LLC or Meta Platforms, Inc. Browse our full{" "}
        <Link href="/blog" className="font-bold text-[#3155E8] underline">
          Guides Library
        </Link>{" "}
        and{" "}
        <Link href="/faq" className="font-bold text-[#3155E8] underline">
          FAQ
        </Link>
        , or send bug reports, feedback, and takedown notices directly through
        our{" "}
        <Link href="/contact" className="font-bold text-[#3155E8] underline">
          Contact page
        </Link>
        .
      </p>
    </EditorialPage>
  );
}
