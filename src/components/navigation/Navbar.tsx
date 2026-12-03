"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  ChevronDown,
  Menu,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { getLocalePath } from "@/lib/i18n/locales";
import { LanguageSwitcher } from "./LanguageSwitcher";

const GUIDE_MENU_ITEMS = [
  {
    href: "/blog",
    title: "All Guides & Tutorials",
    desc: "Browse all 20 step-by-step articles",
  },
  {
    href: "/blog/how-to-make-whatsapp-sound-stickers-browser",
    title: "Browser Maker Walkthrough",
    desc: "Upload, trim, preview & export in 3 steps",
  },
  {
    href: "/blog/android-ios-whatsapp-native-sticker-handoff-explained",
    title: "Android & iPhone Guide",
    desc: "How MP4, WebP & Channel sharing work on mobile",
  },
  {
    href: "/blog/supported-image-gif-video-audio-formats-guide",
    title: "Formats & Limits Spec",
    desc: "512×512 WebP, MP4, 48 kHz Opus & sizes",
  },
  {
    href: "/blog/why-whatsapp-sound-sticker-button-is-missing-and-fix",
    title: "Fix Missing Sound Button",
    desc: "Troubleshoot playback & forwarding issues",
  },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [guidesOpen, setGuidesOpen] = useState(false);
  const guidesRef = useRef<HTMLLIElement>(null);
  const { locale, t } = useI18n();
  const homeBase = getLocalePath(locale);
  const hashBase = homeBase === "/" ? "/#" : `${homeBase}#`;

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (
        guidesRef.current &&
        !guidesRef.current.contains(e.target as Node)
      ) {
        setGuidesOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setGuidesOpen(false);
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const primaryLinks = [
    { href: `${hashBase}studio`, label: t.navCreator },
    { href: "/faq", label: t.navFaq },
    { href: "/about", label: t.footerAbout },
    { href: "/contact", label: t.footerContact },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b-[3px] border-[#17172D] bg-[#FFF9EC]/95 backdrop-blur-md">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6"
      >
        <Link
          href={homeBase}
          className="flex shrink-0 items-center gap-2.5 rounded-xl focus-visible:outline-none"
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
          <li>
            <Link
              href={`${hashBase}studio`}
              className="rounded-full px-3.5 py-1.5 text-sm font-bold text-[#17172D] transition-colors hover:bg-[#FFD43B]/45"
            >
              {t.navCreator}
            </Link>
          </li>

          {/* Interactive Guides Nav Menu */}
          <li ref={guidesRef} className="relative">
            <button
              type="button"
              onClick={() => setGuidesOpen((v) => !v)}
              aria-expanded={guidesOpen}
              aria-haspopup="menu"
              className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-sm font-bold text-[#17172D] transition-colors ${
                guidesOpen ? "bg-[#FFD43B]/65" : "hover:bg-[#FFD43B]/45"
              }`}
            >
              <span>{t.navGuides}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  guidesOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {guidesOpen && (
              <div
                role="menu"
                aria-label="Guides navigation menu"
                className="neo-card absolute left-0 top-full z-50 mt-2 w-80 bg-[#FFF9EC] p-2.5"
              >
                <div className="mb-1.5 flex items-center justify-between px-2.5 pt-1">
                  <span className="text-[11px] font-extrabold uppercase tracking-wide text-[#3155E8]">
                    Step-by-Step Guides
                  </span>
                  <Link
                    href={`${hashBase}how-it-works`}
                    onClick={() => setGuidesOpen(false)}
                    className="text-[11px] font-bold text-[#17172D]/70 hover:text-[#3155E8] hover:underline"
                  >
                    Quick 3 Steps
                  </Link>
                </div>
                <div className="space-y-1">
                  {GUIDE_MENU_ITEMS.map((item, idx) => (
                    <Link
                      key={item.href}
                      role="menuitem"
                      href={item.href}
                      onClick={() => setGuidesOpen(false)}
                      className={`block rounded-xl border px-3 py-2 transition-colors ${
                        idx === 0
                          ? "border-[#17172D]/20 bg-[#FFD43B]/35 hover:bg-[#FFD43B]/60"
                          : "border-transparent bg-white/80 hover:border-[#17172D]/20 hover:bg-white"
                      }`}
                    >
                      <span className="flex items-center gap-1.5 font-[var(--font-display)] text-xs font-extrabold text-[#17172D]">
                        {idx === 0 && <BookOpen className="h-3.5 w-3.5 text-[#3155E8]" />}
                        {item.title}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-[#17172D]/70">
                        {item.desc}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </li>

          {primaryLinks.slice(1).map((link) => (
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

        <div className="flex shrink-0 items-center gap-2">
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
        <div className="border-t-2 border-[#17172D]/15 bg-[#FFF9EC] px-4 pb-4 pt-3 md:hidden">
          <div className="mx-auto max-w-5xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase text-[#17172D]/70">
                {t.languageLabel}
              </span>
              <LanguageSwitcher />
            </div>

            <ul className="grid gap-1">
              <li>
                <Link
                  href={`${hashBase}studio`}
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-3 py-2 text-base font-bold text-[#17172D] hover:bg-[#FFD43B]/35"
                >
                  {t.navCreator}
                </Link>
              </li>
              <li>
                <div className="rounded-2xl border border-[#17172D]/15 bg-white p-2">
                  <Link
                    href="/blog"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-1.5 rounded-xl px-2 py-1.5 text-base font-extrabold text-[#17172D] hover:bg-[#FFD43B]/35"
                  >
                    <BookOpen className="h-4 w-4 text-[#3155E8]" />
                    {t.navGuides}
                  </Link>
                  <div className="mt-1 grid gap-1 pl-2">
                    {GUIDE_MENU_ITEMS.slice(1, 4).map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className="rounded-lg px-2 py-1 text-xs font-semibold text-[#17172D]/80 hover:bg-[#FFF9EC] hover:text-[#3155E8]"
                      >
                        {item.title}
                      </Link>
                    ))}
                  </div>
                </div>
              </li>
              {primaryLinks.slice(1).map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-xl px-3 py-2 text-base font-bold text-[#17172D] hover:bg-[#FFD43B]/35"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <Link
              href={`${hashBase}studio`}
              onClick={() => setOpen(false)}
              className="neo-btn flex w-full items-center justify-center gap-2 rounded-2xl bg-[#FFD43B] px-4 py-3 text-base text-[#17172D]"
            >
              <Sparkles className="h-4 w-4" />
              {t.heroPrimaryCta}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
