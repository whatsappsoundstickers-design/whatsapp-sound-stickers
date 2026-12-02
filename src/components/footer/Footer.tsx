"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, Volume2 } from "lucide-react";
import { LanguageSwitcher } from "@/components/navigation/LanguageSwitcher";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { getLocalePath } from "@/lib/i18n/locales";

export function Footer() {
  const { locale, t } = useI18n();
  const homeBase = getLocalePath(locale);
  const hashBase = homeBase === "/" ? "/#" : `${homeBase}#`;

  const openCookiePreferences = () => {
    window.dispatchEvent(new CustomEvent("open-cookie-consent"));
  };

  return (
    <footer className="border-t-[3px] border-[#17172D] bg-[#17172D] text-[#FFF9EC]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <Link href={homeBase} className="inline-flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#FFF9EC] bg-[#FFD43B]">
                <Volume2 className="h-5 w-5 text-[#17172D]" strokeWidth={2.5} />
              </span>
              <span className="font-[var(--font-display)] text-lg font-extrabold text-white">
                WhatsApp Sound Stickers
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-[#FFF9EC]/80">
              {t.footerTagline}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#A8E6C2]/50 bg-[#A8E6C2]/15 px-3 py-1 text-xs font-semibold text-[#A8E6C2]">
                <ShieldCheck className="h-4 w-4" />
                {t.footerLocalBadge}
              </span>
              <LanguageSwitcher compact />
            </div>
          </div>

          <div>
            <h3 className="font-[var(--font-display)] text-sm font-extrabold uppercase tracking-wider text-[#FFD43B]">
              {t.footerProduct}
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#FFF9EC]/85">
              <li>
                <Link href={`${hashBase}studio`} className="hover:text-[#FFD43B]">
                  {t.navCreator}
                </Link>
              </li>
              <li>
                <Link href={`${hashBase}sounds`} className="hover:text-[#FFD43B]">
                  {t.navSounds}
                </Link>
              </li>
              <li>
                <Link
                  href="/blog/android-ios-whatsapp-native-sticker-handoff-explained"
                  className="hover:text-[#FFD43B]"
                >
                  {t.navPoc}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-[var(--font-display)] text-sm font-extrabold uppercase tracking-wider text-[#FFD43B]">
              {t.footerResources}
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#FFF9EC]/85">
              <li>
                <Link href="/blog" className="hover:text-[#FFD43B]">
                  {t.navGuides}
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-[#FFD43B]">
                  {t.navFaq}
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#FFD43B]">
                  {t.footerAbout}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#FFD43B]">
                  {t.footerContact}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-[var(--font-display)] text-sm font-extrabold uppercase tracking-wider text-[#FFD43B]">
              {t.footerLegal}
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#FFF9EC]/85">
              <li>
                <Link href="/privacy-policy" className="hover:text-[#FFD43B]">
                  {t.footerPrivacy}
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#FFD43B]">
                  {t.footerTerms}
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="hover:text-[#FFD43B]">
                  {t.footerDisclaimerLink}
                </Link>
              </li>
              <li>
                <Link href="/cookie-policy" className="hover:text-[#FFD43B]">
                  {t.footerCookies}
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openCookiePreferences}
                  className="text-left hover:text-[#FFD43B]"
                >
                  {t.footerCookieSettings}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/15 pt-6 text-xs text-[#FFF9EC]/70 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} SoundStickers Studio (www.whatsappsoundstickers.com) —{" "}
            {t.footerDisclaimer}
          </p>
        </div>
      </div>
    </footer>
  );
}
