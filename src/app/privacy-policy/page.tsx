import type { Metadata } from "next";
import Link from "next/link";
import { EditorialPage } from "@/components/seo/EditorialPage";
import { SITE_CONFIG } from "@/lib/seo/site-config";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Comprehensive privacy policy detailing browser-local media processing, contact and optional sharing data, security logs, Google AdSense advertising cookies, Consent Mode v2, and your privacy rights.",
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return (
    <EditorialPage
      badge="Privacy Policy"
      title="Privacy Policy"
      subtitle="Last updated: December 2, 2026"
    >
      <p>
        This Privacy Policy explains how{" "}
        <strong>{SITE_CONFIG.shortName}</strong> ({SITE_CONFIG.domain}, operated
        by {SITE_CONFIG.brandName}) handles information when you visit our
        website, use our in-browser sound sticker tools, read our guides, or
        contact us. We designed our primary editing workflow so that personal
        media remains inside your own browser by default.
      </p>

      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        1. Local Browser Media Processing (Zero Automatic Uploads)
      </h2>
      <p>
        Images, GIFs, videos, audio clips, and microphone recordings selected in
        the Sticker Studio are decoded and encoded locally inside your browser
        using HTML5 Canvas, Web Audio API, MediaRecorder, and single-threaded
        FFmpeg WebAssembly. WebAssembly runtime files load primarily from our own
        same-origin <code>/ffmpeg/</code> directory (falling back to public JS
        CDNs such as jsDelivr or unpkg only if local assets fail to fetch). We do
        not automatically upload, inspect, or store your private creations on
        any remote server, and there is no public user gallery storing private
        uploads.
      </p>

      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        2. Information You Voluntarily Submit
      </h2>
      <ul className="list-disc space-y-2 pl-5 text-sm text-[#17172D]/85">
        <li>
          <strong>Contact &amp; Takedown Inquiries:</strong> When you submit the{" "}
          <Link href="/contact" className="font-bold text-[#3155E8] underline">
            Contact Us
          </Link>{" "}
          form, we collect the name, email address, topic, subject, optional
          reference URL, and message text you provide strictly so we can review
          and respond to your inquiry. Contact tickets are stored in our Upstash
          Redis store for up to 90 days (or removed earlier on request).
        </li>
        <li>
          <strong>Optional WhatsApp Channel Forwarding:</strong> Only if an
          optional operator Channel publisher is active and you explicitly check
          consent to use &ldquo;Post to WhatsApp Channel &amp; Forward,&rdquo;
          the exported WebP sticker, OGG audio, title, category, and selected
          emojis are transmitted to our worker service for publication on the
          public Channel. Do not submit personal, confidential, or third-party
          copyrighted materials to a public Channel.
        </li>
      </ul>

      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        3. Infrastructure, Security &amp; Abuse Prevention Logs
      </h2>
      <p>
        Like most web applications, our hosting provider (Vercel) processes
        standard HTTP request metadata (such as IP address, user agent, and
        requested URL) to deliver pages reliably and defend against denial of
        service attacks. When you interact with server endpoints such as{" "}
        <code>/api/contact</code> or <code>/api/channel/publish</code>, a
        short-lived IP counter is stored in Upstash Redis (1-hour rolling window)
        to enforce rate limits. Where active, Cloudflare Turnstile may perform
        automated bot verification.
      </p>

      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        4. Google AdSense &amp; Third-Party Advertising Cookies
      </h2>
      <p>
        We may display clearly labeled advertisements through Google AdSense to
        keep our studio free without paywalls. In accordance with Google&apos;s
        publisher policies:
      </p>
      <ul className="list-disc space-y-2 pl-5 text-sm text-[#17172D]/85">
        <li>
          Third-party vendors, including Google, use cookies to serve ads based
          on a user&apos;s prior visits to this website or other websites.
        </li>
        <li>
          Google&apos;s use of advertising cookies enables it and its partners to
          serve ads to you based on your visit to {SITE_CONFIG.domain} and/or
          other sites on the Internet.
        </li>
        <li>
          You may opt out of personalized advertising at any time by visiting{" "}
          <a
            href="https://myadcenter.google.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-[#3155E8] underline"
          >
            Google My Ad Center
          </a>{" "}
          or{" "}
          <a
            href="https://adssettings.google.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-[#3155E8] underline"
          >
            Google Ads Settings
          </a>
          . You can also opt out of many third-party vendors&apos; use of
          cookies for personalized advertising by visiting{" "}
          <a
            href="https://www.aboutads.info/choices/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-[#3155E8] underline"
          >
            www.aboutads.info/choices
          </a>{" "}
          (or{" "}
          <a
            href="https://www.youronlinechoices.eu/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-[#3155E8] underline"
          >
            www.youronlinechoices.eu
          </a>{" "}
          in Europe).
        </li>
        <li>
          Learn more about how Google handles data on partner sites at{" "}
          <a
            href="https://policies.google.com/technologies/partner-sites"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-[#3155E8] underline"
          >
            policies.google.com/technologies/partner-sites
          </a>
          .
        </li>
      </ul>

      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        5. Google Consent Mode v2 &amp; EEA / UK / Swiss Visitors
      </h2>
      <p>
        We configure Google Consent Mode v2 directly inside our document header
        so that <code>ad_storage</code>, <code>ad_user_data</code>,{" "}
        <code>ad_personalization</code>, and <code>analytics_storage</code>{" "}
        default to <code>denied</code> globally and explicitly across EEA, UK,
        and Swiss regions before any third-party tags activate. Until ad units
        are enabled post-approval, no AdSense advertising cookies are active on
        this website. Once advertising is enabled for visitors in the EEA, UK,
        or Switzerland, Google&apos;s Privacy &amp; Messaging IAB TCF
        Consent Management Platform will manage partner consent alongside your
        browser preferences. You can review or update local preferences anytime
        via our{" "}
        <Link
          href="/cookie-policy"
          className="font-bold text-[#3155E8] underline"
        >
          Cookie Policy
        </Link>{" "}
        or the Cookie Settings button in the footer.
      </p>

      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        6. Your Regional Privacy Rights (GDPR / UK GDPR / CCPA-CPRA)
      </h2>
      <p>
        Depending on where you live, you may have the right to request access
        to, correction of, or deletion of personal information you submitted
        (such as contact messages), withdraw previously granted advertising
        consent, or restrict processing. We do not sell personal contact
        information for monetary consideration; advertising cookies shared only
        with your consent can be declined via Consent Preferences or the opt-out
        tools linked above.
      </p>

      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        7. Children&apos;s Privacy
      </h2>
      <p>
        {SITE_CONFIG.shortName} is intended for a general audience and is not
        directed at children under 13 years of age (or under 16 where applicable
        under regional law). We do not knowingly collect personal contact data
        from children. If you believe a child submitted personal details via our
        contact form, please notify us so we can remove that record promptly.
      </p>

      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        8. Changes &amp; Contact
      </h2>
      <p>
        We update the &ldquo;Last updated&rdquo; date above whenever this
        policy changes. Privacy or deletion inquiries can be sent through our{" "}
        <Link href="/contact" className="font-bold text-[#3155E8] underline">
          Contact page
        </Link>{" "}
        or emailed to{" "}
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
