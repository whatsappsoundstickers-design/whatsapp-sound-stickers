import type { Metadata } from "next";
import Link from "next/link";
import { EditorialPage } from "@/components/seo/EditorialPage";
import { SITE_CONFIG } from "@/lib/seo/site-config";

export const metadata: Metadata = {
  title: "About SoundStickers Studio",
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
        Inside SoundStickers Studio, every processing stage—interactive 1:1
        square cropping, caption layout, photo motion transforms, interactive{" "}
        <strong>Clip Range</strong> waveform trimming, voice pitch/echo filtering,
        and final multimedia encoding—runs inside your browser memory through
        HTML5 Canvas, Web Audio API, MediaRecorder, and single-threaded FFmpeg
        WebAssembly loaded cleanly from our own same-origin static assets. Your
        personal media never automatically leaves your computer or phone, and we
        never ask visitors to log into WhatsApp or scan any linked-device QR
        code.
      </p>

      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        2. Original Procedural Sound Synthesis
      </h2>
      <p>
        Rather than scraping or redistributing copyrighted clips from social
        media or commercial soundboards, every preset inside our{" "}
        <strong>Soundboard SFX</strong> library (17 presets across Comedy,
        Memes, Reactions, Gaming, Tamil, Sinhala, and Notification moods) is
        generated mathematically on demand using the Web Audio API. Sounds
        synthesize locally into clean 16-bit PCM WAV waveforms ready to mix with
        personal photos, custom audio uploads, or fresh microphone recordings.
      </p>

      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        3. Single-Threaded WASM Architecture &amp; Device Coverage
      </h2>
      <p>
        Many browser converters rely on multi-threaded{" "}
        <code>SharedArrayBuffer</code> builds that fail on iPhone Safari or strict
        embedded browsers whenever cross-origin isolation headers block page
        resources. SoundStickers Studio intentionally runs single-threaded FFmpeg
        WebAssembly paired with same-origin Blob worker execution under{" "}
        <code>/ffmpeg/</code> so exports finish smoothly across Android Chrome,
        iOS Safari, and desktop browsers without fragile flags or login walls.
      </p>

      <div className="overflow-x-auto rounded-2xl border-2 border-[#17172D] bg-[#FFF9EC]">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="border-b-2 border-[#17172D] bg-[#FFD43B] text-[#17172D]">
            <tr>
              <th className="px-4 py-2.5 font-extrabold">Processing Stage</th>
              <th className="px-4 py-2.5 font-extrabold">Browser Engine Used</th>
              <th className="px-4 py-2.5 font-extrabold">Server Transfer</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#17172D]/15 text-[#17172D]/85">
            <tr>
              <td className="px-4 py-2.5 font-semibold">Crop, Motion &amp; Captions</td>
              <td className="px-4 py-2.5">HTML5 Canvas 2D + Client Frames</td>
              <td className="px-4 py-2.5 font-semibold text-[#075E54]">0 KB (Local)</td>
            </tr>
            <tr>
              <td className="px-4 py-2.5 font-semibold">Voice Filters &amp; Soundboard</td>
              <td className="px-4 py-2.5">Web Audio API (OfflineAudioContext)</td>
              <td className="px-4 py-2.5 font-semibold text-[#075E54]">0 KB (Local)</td>
            </tr>
            <tr>
              <td className="px-4 py-2.5 font-semibold">MP4 / WebP / Opus Encoding</td>
              <td className="px-4 py-2.5">Same-Origin FFmpeg WebAssembly</td>
              <td className="px-4 py-2.5 font-semibold text-[#075E54]">0 KB (Local)</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        4. Honest Engineering &amp; Platform Transparency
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
        5. Creator, Editorial Principles &amp; Independence
      </h2>
      <div className="rounded-2xl border-2 border-[#17172D] bg-[#FFF9EC] p-4 sm:p-5">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#3155E8]">
          Creator &amp; Maintainer
        </p>
        <p className="mt-1 font-[var(--font-display)] text-lg font-extrabold text-[#17172D]">
          {SITE_CONFIG.author.name}
        </p>
        <p className="text-xs font-bold text-[#17172D]/70">
          {SITE_CONFIG.author.role}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-[#17172D]/85">
          {SITE_CONFIG.author.bio}
        </p>
      </div>
      <p>
        Our tutorials and technical references are written and updated alongside
        actual code changes across Chrome, Safari, Firefox, and Edge. Whenever
        adaptive WebP compression tiers, clip timing bounds, or mobile share
        capabilities change, we update both our encoder logic and public guides.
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
