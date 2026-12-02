"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, Volume2, X, Sparkles } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { getLocalePath } from "@/lib/i18n/locales";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { locale, t } = useI18n();
  const homeBase = getLocalePath(locale);
  const hashBase = homeBase === "/" ? "/#" : `${homeBase}#`;

  const navLinks = [
    { href: `${hashBase}studio`, label: t.navCreator },
    { href: "/blog", label: t.navGuides },
    { href: "/faq", label: t.navFaq },
    { href: "/about", label: t.footerAbout },
    { href: "/contact", label: t.footerContact },
  ];

  return (
    <header className="sticky top-0 z-40 w-full px-3 pt-3 sm:px-6">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-5xl items-center justify-between rounded-full border-[2.5px] border-[#17172D] bg-[#FFF9EC]/95 px-4 py-2 shadow-[4px_4px_0px_#17172D] backdrop-blur-sm"
      >
        <Link
          href={homeBase}
          className="flex items-center gap-2.5 rounded-xl focus-visible:outline-none"
          aria-label="WhatsApp Sound Stickers Home"
        >
          <span className="flex h-9 w-9 -rotate-3 items-center justify-center rounded-xl border-2 border-[#17172D] bg-[#FFD43B] shadow-[2px_2px_0px_#17172D]">
            <Volume2 className="h-5 w-5 text-[#17172D]" strokeWidth={2.5} />
          </span>
          <span className="font-[var(--font-display)] text-base font-extrabold tracking-tight text-[#17172D] sm:text-lg">
            SoundStickers
          </span>
        </Link>

        {/* Desktop links */}
        <ul className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="rounded-full px-3.5 py-1.5 text-sm font-bold text-[#17172D] transition-colors hover:bg-[#FFD43B]/45"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <LanguageSwitcher compact />
          </div>

          <Link
            href={`${hashBase}studio`}
            className="neo-btn hidden items-center gap-1.5 rounded-full bg-[#FFD43B] px-4 py-2 text-sm text-[#17172D] sm:inline-flex"
          >
            <Sparkles className="h-4 w-4" />
            {t.navMakeCta}
          </Link>

          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="neo-btn inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#17172D] md:hidden"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile drawer */}
      {open && (
        <div className="mx-auto mt-2 max-w-5xl rounded-3xl border-[2.5px] border-[#17172D] bg-[#FFF9EC] p-4 shadow-[4px_4px_0px_#17172D] md:hidden">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase text-[#17172D]/70">
              {t.languageLabel}
            </span>
            <LanguageSwitcher />
          </div>
          <ul className="grid gap-1.5">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-2xl border-2 border-transparent px-3 py-2 text-base font-bold text-[#17172D] hover:border-[#17172D] hover:bg-[#FFD43B]/35"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href={`${hashBase}studio`}
            onClick={() => setOpen(false)}
            className="neo-btn mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#FFD43B] px-4 py-3 text-base text-[#17172D]"
          >
            <Sparkles className="h-4 w-4" />
            {t.heroPrimaryCta}
          </Link>
        </div>
      )}
    </header>
  );
}
