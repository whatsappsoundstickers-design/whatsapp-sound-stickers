import type { Metadata } from "next";
import Link from "next/link";
import { EditorialPage } from "@/components/seo/EditorialPage";
import { CopyEmailButton } from "@/components/contact/CopyEmailButton";
import { ContactForm } from "@/components/contact/ContactForm";
import { SITE_CONFIG } from "@/lib/seo/site-config";

export const metadata: Metadata = {
  title: "Contact Us & Copyright Takedown Inquiries",
  description:
    "Contact WhatsApp Sound Stickers for browser troubleshooting, privacy/GDPR deletion requests, editorial feedback, or copyright/DMCA takedown notices.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <EditorialPage
      badge="Contact & Support"
      title="Contact Us"
      subtitle="Questions, bug reports, privacy requests, and copyright takedown notices."
    >
      <p>
        We welcome constructive feedback, browser compatibility bug reports,
        documentation corrections, privacy inquiries, and formal rights-holder
        notices. Use the online form below to log a message directly or copy our
        support address to reach us from your preferred mail provider. Because{" "}
        <strong>{SITE_CONFIG.shortName}</strong> ({SITE_CONFIG.domain}) operates
        independently as an online web utility, we do not maintain a telephone
        support center or accept physical mail at a public street address.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2.5 rounded-2xl border-2 border-[#17172D] bg-[#FFF9EC] p-4">
          <p className="text-xs font-extrabold uppercase text-[#17172D]/70">
            Direct Support &amp; Moderation Email
          </p>
          <a
            href={`mailto:${SITE_CONFIG.email}`}
            className="block font-[var(--font-display)] text-lg font-extrabold text-[#3155E8] underline break-all"
          >
            {SITE_CONFIG.email}
          </a>
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <CopyEmailButton email={SITE_CONFIG.email} />
          </div>
          <p className="text-xs text-[#17172D]/75">
            Ideal when attaching screenshots, codec error messages, or formal
            DMCA ownership paperwork.
          </p>
        </div>

        <div className="space-y-2 rounded-2xl border-2 border-[#17172D] bg-[#FFF9EC] p-4">
          <p className="text-xs font-extrabold uppercase text-[#17172D]/70">
            Response Time &amp; Quick Diagnostics
          </p>
          <p className="font-[var(--font-display)] text-lg font-extrabold text-[#17172D]">
            2–3 Business Days
          </p>
          <p className="text-xs leading-relaxed text-[#17172D]/80">
            Verified copyright removal and privacy requests are prioritized. If
            your webmail app is closed, draft your message below and use the{" "}
            <strong>Copy Message Text</strong> button alongside{" "}
            <strong>Send Message</strong>.
          </p>
          <p className="text-xs text-[#17172D]/75">
            Check self-help first:{" "}
            <Link href="/faq" className="font-bold text-[#3155E8] underline">
              FAQ
            </Link>{" "}
            •{" "}
            <Link
              href="/blog/troubleshooting-whatsapp-sticker-audio-sync-and-export-errors"
              className="font-bold text-[#3155E8] underline"
            >
              Troubleshooting Guide
            </Link>
          </p>
        </div>
      </div>

      <ContactForm />

      <section className="space-y-2.5 pt-2">
        <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
          Helpful Details to Include in Bug Reports
        </h2>
        <p>
          When reporting a video decoding problem, microphone permission prompt,
          or playback sync issue, including a few technical details helps us
          reproduce and fix it faster:
        </p>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-[#17172D]/85">
          <li>
            Your operating system and browser version (for example, Android 15
            Chrome, iPhone Safari, or Windows Edge).
          </li>
          <li>
            Input file formats you tested (PNG, GIF, HEVC MOV, MP4, MP3, M4A)
            and approximate duration in seconds.
          </li>
          <li>
            Whether an error happened during preview playback, FFmpeg bundle
            encoding, or device share sheet handoff.
          </li>
        </ul>
      </section>

      <section className="space-y-3 pt-2">
        <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
          Copyright &amp; DMCA Removal Procedure
        </h2>
        <p>
          Our website does not host a public user sticker gallery, and all 17
          built-in sound presets are synthesized procedurally using the Web
          Audio API without third-party audio samples. However, if you believe
          any reference, guide example, or optional Community Channel post
          infringes your copyright, choose{" "}
          <strong>Copyright / DMCA Removal Request</strong> above or email{" "}
          <a
            href={`mailto:${SITE_CONFIG.email}`}
            className="font-bold text-[#3155E8] underline"
          >
            {SITE_CONFIG.email}
          </a>{" "}
          with:
        </p>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-[#17172D]/85">
          <li>
            A clear description of the copyrighted audio or visual work you own
            or are authorized to enforce.
          </li>
          <li>
            The exact page URL or optional Channel reference identifier where
            the material appears.
          </li>
          <li>
            Your full name and active reply email address so we can follow up
            and confirm resolution.
          </li>
          <li>
            A good-faith statement confirming the disputed use is not authorized
            by the copyright holder, its agent, or applicable law.
          </li>
        </ul>
      </section>

      <section className="space-y-2.5 pt-2">
        <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
          How Inquiries Are Reviewed &amp; Handled
        </h2>
        <p>
          Every ticket submitted through the form receives a structured
          reference identifier (for example, <code>MSG-YYYYMMDD-XXXXXX</code>) and
          is triaged by category so urgent copyright takedowns, privacy
          deletion requests, and browser regression reports are not lost in
          unfiltered inbox threads.
        </p>
        <p>
          To keep spam automation off our support queues without tracking users,
          submissions apply basic per-IP hourly rate limiting and schema checks.
          Once your inquiry is resolved, contact ticket entries expire
          automatically within 90 days—or earlier whenever you ask us to purge a
          record immediately.
        </p>
        <p>
          For full details on local media handling, browser storage keys, or
          privacy rights, see our{" "}
          <Link
            href="/privacy-policy"
            className="font-bold text-[#3155E8] underline"
          >
            Privacy Policy
          </Link>{" "}
          and{" "}
          <Link href="/terms" className="font-bold text-[#3155E8] underline">
            Terms of Service
          </Link>
          .
        </p>
      </section>
    </EditorialPage>
  );
}
