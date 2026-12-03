import type { Metadata } from "next";
import Link from "next/link";
import { EditorialPage } from "@/components/seo/EditorialPage";
import { OpenCookieConsentButton } from "@/components/seo/OpenCookieConsentButton";
import { SITE_CONFIG } from "@/lib/seo/site-config";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description:
    "How browser localStorage, Google Consent Mode v2, security tokens, and optional advertising cookies work on www.whatsappsoundstickers.com.",
  alternates: { canonical: "/cookie-policy" },
};

export default function CookiePolicyPage() {
  return (
    <EditorialPage
      badge="Cookies & Storage"
      title="Cookie Policy"
      subtitle={`Last updated: December 4, 2026 • Transparent guide to cookies and browser storage on ${SITE_CONFIG.domain}.`}
    >
      <p>
        This Cookie Policy explains what cookies, browser{" "}
        <code>localStorage</code> entries, and consent signals may be set when
        you visit <strong>{SITE_CONFIG.shortName}</strong> ({SITE_CONFIG.domain}
        ). Because our interactive sticker creation pipeline runs locally using
        HTML5 Canvas, Web Audio API, and FFmpeg WebAssembly, your images,
        videos, and voice recordings are stored temporarily only in browser RAM
        during editing—never inside cookies or tracking storage.
      </p>

      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        1. Browser Storage vs. HTTP Cookies Explained
      </h2>
      <p>
        Websites commonly combine first-party browser storage keys (held on your
        device to remember interface choices) with optional HTTP cookies used by
        security widgets or consented advertising partners. The table below lists
        the exact mechanisms relevant to this website:
      </p>

      <div className="overflow-x-auto rounded-2xl border-2 border-[#17172D] bg-[#FFF9EC]">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="border-b-2 border-[#17172D] bg-[#FFD43B] text-[#17172D]">
            <tr>
              <th className="px-4 py-2.5 font-extrabold">Mechanism / Key</th>
              <th className="px-4 py-2.5 font-extrabold">Category</th>
              <th className="px-4 py-2.5 font-extrabold">Purpose &amp; Lifespan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#17172D]/15 text-[#17172D]/85">
            <tr>
              <td className="px-4 py-2.5 font-mono text-xs font-bold">
                wss_consent_v2
              </td>
              <td className="px-4 py-2.5 font-semibold">
                Essential (localStorage)
              </td>
              <td className="px-4 py-2.5">
                Stores your privacy bar choice (&ldquo;Essential Only&rdquo; or
                &ldquo;Accept All&rdquo;) locally until cleared so the banner
                respects your selection across page views.
              </td>
            </tr>
            <tr>
              <td className="px-4 py-2.5 font-mono text-xs font-bold">
                wss_lang
              </td>
              <td className="px-4 py-2.5 font-semibold">
                Functional (localStorage)
              </td>
              <td className="px-4 py-2.5">
                Remembers your chosen interface language (English, Español,
                Português, தமிழ், සිංහල, हिन्दी, or العربية) when switching
                translations.
              </td>
            </tr>
            <tr>
              <td className="px-4 py-2.5 font-semibold">
                Google Tag Manager (<code>GTM-WC26L69Q</code>)
              </td>
              <td className="px-4 py-2.5 font-semibold">
                Tag Management &amp; Analytics (Consent-Gated)
              </td>
              <td className="px-4 py-2.5">
                Loads dynamically inside the document header only after{" "}
                <code>gtag(&apos;consent&apos;, &apos;default&apos;, ...)</code>{" "}
                executes synchronously so measurement respects your regional
                consent choices without accessing browser media files.
              </td>
            </tr>
            <tr>
              <td className="px-4 py-2.5 font-semibold">
                Google AdSense Cookies
              </td>
              <td className="px-4 py-2.5 font-semibold">
                Advertising (Optional / Consent-Gated)
              </td>
              <td className="px-4 py-2.5">
                When Google AdSense is enabled and permitted by your consent
                choices, Google and partners use advertising cookies to deliver
                relevant ads, limit repeat impressions, and prevent ad fraud.
              </td>
            </tr>
            <tr>
              <td className="px-4 py-2.5 font-semibold">
                Upstash Redis Abuse Counters
              </td>
              <td className="px-4 py-2.5 font-semibold">
                Security (Server-Side Rate Limit)
              </td>
              <td className="px-4 py-2.5">
                Transient 1-hour server IP rate-limit counters applied only when
                submitting <code>/api/contact</code> or optional{" "}
                <code>/api/channel/publish</code> requests—zero browser tracking
                cookies are stored on your device.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        2. Google Consent Mode v2 &amp; EEA / UK / Swiss Visitors
      </h2>
      <p>
        Before optional advertising or analytics tags execute on any page, our
        inline header bootstrap initializes Google Consent Mode v2 synchronously
        with <code>ad_storage</code>, <code>ad_user_data</code>,{" "}
        <code>ad_personalization</code>, and <code>analytics_storage</code>{" "}
        defaulting to <code>denied</code> (including region-scoped defaults for
        EEA, UK, and Swiss visitors) prior to requesting{" "}
        <code>GTM-WC26L69Q</code>. Selecting &ldquo;Essential Only&rdquo; keeps
        those flags denied; selecting &ldquo;Accept All&rdquo; updates signals in{" "}
        <code>wss_consent_v2</code>. When AdSense serves ads in the EEA, UK, or
        Switzerland, a Google-certified IAB TCF Consent Management Platform
        handles regulatory partner disclosures.
      </p>

      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        3. What Browser Local Storage Never Stores
      </h2>
      <p>
        Because we require zero account logins and never sync cloud libraries,
        we do not write personal phone numbers, WhatsApp QR session tokens,
        chat histories, cropped photos, or microphone voice recordings into HTTP
        cookies, <code>localStorage</code>, or <code>IndexedDB</code>. Exported
        MP4, WebP, Opus OGG, MP3, and cover JPG files remain temporarily in
        local browser JavaScript memory URLs strictly for preview and manual
        downloading until you close, reload, or navigate away from the tab.
      </p>

      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        4. Manage Preferences or Opt Out Anytime
      </h2>
      <p>
        You stay in full control of browser storage and personalized ad
        settings. You can reopen our preference prompt anytime below, clear{" "}
        <code>localStorage</code> and cookies inside Chrome, Safari, Edge, or
        Firefox site settings, or customize personalized advertising across
        websites using Google&apos;s and industry opt-out controls:
      </p>
      <div className="flex flex-wrap items-center gap-3 pt-1">
        <OpenCookieConsentButton />
        <a
          href="https://myadcenter.google.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-extrabold text-[#3155E8] underline sm:text-sm"
        >
          Google My Ad Center
        </a>
        <a
          href="https://www.aboutads.info/choices/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-extrabold text-[#3155E8] underline sm:text-sm"
        >
          Digital Advertising Alliance Opt-Out
        </a>
      </div>

      <p className="pt-2 text-sm text-[#17172D]/80">
        For full details on contact inquiry retention, server rate-limiting,
        and regional privacy rights, read our{" "}
        <Link
          href="/privacy-policy"
          className="font-bold text-[#3155E8] underline"
        >
          Privacy Policy
        </Link>{" "}
        or message us via{" "}
        <Link href="/contact" className="font-bold text-[#3155E8] underline">
          Contact Us
        </Link>
        .
      </p>
    </EditorialPage>
  );
}
