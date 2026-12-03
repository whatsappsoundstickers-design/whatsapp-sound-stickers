import type { Metadata } from "next";
import Link from "next/link";
import { EditorialPage } from "@/components/seo/EditorialPage";
import { SITE_CONFIG } from "@/lib/seo/site-config";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms governing acceptable use, intellectual property, synthesized sound licenses, DMCA notices, and service limitations for WhatsApp Sound Stickers.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <EditorialPage
      badge="Terms of Service"
      title="Terms of Service"
      subtitle="Last updated: December 4, 2026"
    >
      <p>
        By accessing or using <strong>{SITE_CONFIG.shortName}</strong> (
        {SITE_CONFIG.domain}), you agree to the terms outlined below. If you do
        not agree with these terms, please discontinue using the website.
      </p>

      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        1. Purpose &amp; Eligibility
      </h2>
      <p>
        {SITE_CONFIG.brandName} provides a free, browser-based multimedia studio
        and educational guides designed to help visitors create synchronized
        visual and audio stickers in standard web formats (MP4, WebP, OGG Opus,
        MP3, and JPG). You confirm that you are of legal age in your
        jurisdiction (or have verifiable parental permission where required) to
        use this web service.
      </p>

      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        2. Acceptable Use &amp; Prohibited Conduct
      </h2>
      <p>You agree not to use this website or its endpoints to:</p>
      <ul className="list-disc space-y-1.5 pl-5 text-sm text-[#17172D]/85">
        <li>
          Process, upload, or attempt to forward illegal, non-consensual,
          sexually explicit, hateful, harassing, defamatory, or fraudulent
          material.
        </li>
        <li>
          Bypass rate limits, automate spam submissions, inject malicious code,
          or overload server APIs (<code>/api/contact</code> or optional{" "}
          <code>/api/channel/*</code> endpoints).
        </li>
        <li>
          Misrepresent generated exports as an official product endorsed by
          WhatsApp LLC or Meta Platforms, Inc.
        </li>
      </ul>

      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        3. Intellectual Property &amp; Built-In Sound Library
      </h2>
      <p>
        You retain ownership of original photos, artwork, videos, and voice
        recordings that you edit locally inside your browser. By opting in to
        any public Channel forwarding feature (when available), you represent
        that you hold all necessary rights and licenses to publish both the
        visual media and audio track publicly, and you acknowledge we may remove
        or decline any submission at our sole discretion.
      </p>
      <p>
        Our built-in 17 Soundboard SFX presets are procedurally synthesized in
        browser code using the Web Audio API rather than sourced from
        third-party recordings, and photo animation/caption styles render locally
        on HTML5 Canvas. You are free to mix those built-in presets with your
        own original photos, graphics, and voice recordings for personal chat
        reactions. You may not represent our synthesized sound library or web
        interface as your own standalone software product or upload third-party
        copyrighted audio, music tracks, or private likenesses without
        authorization.
      </p>

      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        4. Copyright Infringement &amp; DMCA Notice
      </h2>
      <p>
        We respect the intellectual property rights of creators, musicians,
        studios, and brands. If you believe any content accessible through our
        website or optional Channel link infringes your copyright, please submit
        a formal removal request through our{" "}
        <Link href="/contact" className="font-bold text-[#3155E8] underline">
          Contact &amp; DMCA page
        </Link>{" "}
        or email{" "}
        <a
          href={`mailto:${SITE_CONFIG.email}`}
          className="font-bold text-[#3155E8] underline"
        >
          {SITE_CONFIG.email}
        </a>
        .
      </p>

      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        5. Third-Party Platforms &amp; Compatibility Changes
      </h2>
      <p>
        Because browser engines (Chrome, Safari, Edge, Firefox) and mobile
        messaging apps (Android and iOS WhatsApp builds) change their security
        sandboxes, file-size limits, and Web Share behavior independently, we do
        not guarantee that exported files will automatically register as native
        in-app sound stickers across every device or OS update.
      </p>

      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        6. Disclaimer of Warranties &amp; Limitation of Liability
      </h2>
      <p>
        The website, interactive studio, exported binaries, and educational
        guides are provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;
        without warranties of any kind, express or implied. To the fullest
        extent permitted by applicable law, {SITE_CONFIG.brandName} shall not be
        liable for indirect, incidental, or consequential damages resulting from
        browser crashes, lost unsaved edits, third-party app updates, or
        user-created content.
      </p>

      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        7. Governing Terms Updates &amp; Contact
      </h2>
      <p>
        We may revise these Terms of Service periodically as browser encoders,
        export capabilities, or regional legal obligations evolve. Material
        changes are reflected by updating the &ldquo;Last updated&rdquo; date
        at the top of this page. Continued use of the studio or guides after an
        update indicates acceptance of the revised terms. If you have questions
        about permitted uses, trademark attribution, or Channel moderation
        rules, please contact us through our{" "}
        <Link href="/contact" className="font-bold text-[#3155E8] underline">
          Contact page
        </Link>{" "}
        or email{" "}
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
