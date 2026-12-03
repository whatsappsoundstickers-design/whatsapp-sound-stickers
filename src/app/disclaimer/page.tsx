import type { Metadata } from "next";
import Link from "next/link";
import { EditorialPage } from "@/components/seo/EditorialPage";
import { SITE_CONFIG } from "@/lib/seo/site-config";

export const metadata: Metadata = {
  title: "Disclaimer",
  description:
    "Independence notice regarding WhatsApp LLC and Meta Platforms, honest browser/OS sharing limits, user media responsibility, and advertising disclosures.",
  alternates: { canonical: "/disclaimer" },
};

export default function DisclaimerPage() {
  return (
    <EditorialPage
      badge="Disclaimer"
      title="Disclaimer"
      subtitle="Independence statement, technical transparency, and advertising disclosure."
    >
      <p>
        Please read this Disclaimer carefully before relying on tutorials,
        compatibility notes, or exported media bundles generated using{" "}
        <strong>{SITE_CONFIG.shortName}</strong> ({SITE_CONFIG.domain}).
      </p>

      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        1. Non-Affiliation &amp; Trademark Notice
      </h2>
      <p>
        <strong>{SITE_CONFIG.shortName}</strong> ({SITE_CONFIG.domain}) is an
        independent web utility created and maintained by{" "}
        {SITE_CONFIG.brandName}. We are <strong>not</strong> affiliated with,
        endorsed by, sponsored by, partnered with, or officially connected to
        WhatsApp LLC or Meta Platforms, Inc. in any manner. &ldquo;WhatsApp&rdquo;
        is a registered trademark of WhatsApp LLC; references on this website
        exist solely to explain user workflows and multimedia container
        compatibility.
      </p>

      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        2. Honest Browser &amp; Mobile OS Compatibility Limits
      </h2>
      <p>
        Web browsers execute within strict mobile and desktop security
        sandboxes designed to protect user data. Unlike installed native mobile
        sticker pack applications, standard web applications cannot register an
        Android <code>ContentProvider</code> URI (<code>content://</code>) or
        write arbitrary custom iOS <code>UIPasteboard</code> identifiers (
        <code>net.whatsapp.third-party.sticker-pack</code>).
      </p>
      <p>
        Using the browser Web Share API (<code>navigator.share()</code>)
        passes standalone MP4 video, animated WebP, or audio files to your
        device&apos;s native share menu. How a receiving messaging app renders
        those files depends on your operating system, regional WhatsApp app
        version, and installed features at that time. Read our detailed{" "}
        <Link
          href="/blog/android-ios-whatsapp-native-sticker-handoff-explained"
          className="font-bold text-[#3155E8] underline"
        >
          Android &amp; iOS Compatibility Guide
        </Link>{" "}
        for exact capabilities by platform.
      </p>

      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        3. User Media &amp; Copyright Responsibility
      </h2>
      <p>
        Because photos, animated graphics, video clips, uploaded audio tracks,
        and live microphone recordings are edited locally inside your own
        browser tab without automatic server inspection, you are solely
        responsible for ensuring you own or hold permission to use and distribute
        any materials you process with SoundStickers Studio. Built-in Sound
        Library presets are procedurally synthesized in browser Web Audio code
        for creative mixing without third-party master recordings.
      </p>

      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        4. Educational Guides, External Links &amp; Accuracy
      </h2>
      <p>
        All tutorials, FFmpeg WebAssembly optimization notes, and browser
        troubleshooting guides in our{" "}
        <Link href="/blog" className="font-bold text-[#3155E8] underline">
          Guides section
        </Link>{" "}
        and{" "}
        <Link href="/faq" className="font-bold text-[#3155E8] underline">
          FAQ
        </Link>{" "}
        are published for general educational and informational purposes. While
        we test encoding behavior regularly across Chrome, Safari, Edge, and
        Firefox, browser codecs and third-party messaging specifications evolve
        continuously without advance notice. Outbound links to external privacy
        preference portals or platform specifications are provided solely for
        convenience; we do not control external websites or their privacy
        practices.
      </p>

      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        5. Optional Public Channel Forwarding &amp; No Guarantee of Delivery
      </h2>
      <p>
        If an optional public WhatsApp Channel forward button is enabled and you
        explicitly check the consent prompt to submit an original creation,
        delivery to a third-party messaging channel depends on external app
        uptime, server-side rate limits, and automated safety screening. Because
        public Channels are visible broadly, creators remain solely responsible
        for ensuring every submitted sound and graphic respects copyright and
        community guidelines, and we make no guarantee that optional forwarding
        remains uninterrupted or that all receiving app versions render audio
        stickers identically.
      </p>

      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        6. Advertising &amp; External Site Disclosure
      </h2>
      <p>
        To keep core browser-based sticker tools accessible free of charge
        without account walls, login requirements, or usage subscriptions,{" "}
        {SITE_CONFIG.domain} may display clearly separated third-party
        advertisements (such as Google AdSense). Ad placements do not constitute
        personal endorsement of third-party advertisers, products, or external
        websites, and visitors are encouraged to review third-party policies
        before submitting personal details externally. Review our{" "}
        <Link
          href="/privacy-policy"
          className="font-bold text-[#3155E8] underline"
        >
          Privacy Policy
        </Link>{" "}
        and{" "}
        <Link
          href="/cookie-policy"
          className="font-bold text-[#3155E8] underline"
        >
          Cookie Policy
        </Link>{" "}
        for full cookie controls, Consent Mode v2 settings, and opt-out tools.
      </p>
    </EditorialPage>
  );
}
