import type { Metadata } from "next";
import { EditorialPage } from "@/components/seo/EditorialPage";
import { SITE_CONFIG } from "@/lib/seo/site-config";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Privacy policy explaining local browser media processing, optional community uploads, cookies, and Google Consent Mode v2.",
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return (
    <EditorialPage
      badge="Privacy"
      title="Privacy Policy"
      subtitle="Last updated: November 29, 2026"
    >
      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        1. Local Media Processing
      </h2>
      <p>
        Media files you select in the Sticker Studio (images, GIFs, videos,
        audio files, and microphone recordings) are processed locally inside your
        web browser using Web Audio API and FFmpeg WebAssembly. We do not
        automatically upload or store private sticker creations on our servers.
      </p>
      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        2. Optional WhatsApp Channel Publishing
      </h2>
      <p>
        Your stickers remain private in your browser by default. Only if you
        explicitly opt in to &ldquo;Post to WhatsApp Channel &amp; Forward&rdquo;
        are the exported WebP and OGG files sent to the operator Channel
        publisher.
      </p>
      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        3. Advertising & Consent Mode v2
      </h2>
      <p>
        We may display advertisements (such as Google AdSense) to keep the tool
        free. Advertising and analytics storage default to denied via Google
        Consent Mode v2 until you grant consent in our Cookie Preferences
        banner.
      </p>
      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        4. Contact
      </h2>
      <p>
        Questions regarding privacy or deletion requests can be sent to{" "}
        <a
          href={`mailto:${SITE_CONFIG.email}`}
          className="font-bold text-[#3155E8] underline"
        >
          {SITE_CONFIG.email}
        </a>
        .
      </p>
    </EditorialPage>
  );
}
