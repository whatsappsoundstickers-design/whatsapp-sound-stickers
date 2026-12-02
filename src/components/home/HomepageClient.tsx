"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  FileCode2,
  Laptop,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Volume2,
} from "lucide-react";
import { HeroSection } from "@/components/hero/HeroSection";
import { StickerStudio } from "@/components/studio/StickerStudio";
import { BLOG_ARTICLES } from "@/lib/seo/content-data";
import { useI18n } from "@/lib/i18n/I18nProvider";

const EXAMPLE_STICKERS = [
  {
    emoji: "🙀",
    title: "Huh?! Confused Cat",
    sound: "Huh?! Confused (1.6s)",
    bg: "bg-[#FFD43B]/40",
  },
  {
    emoji: "🗿",
    title: "Deadpan Bruh",
    sound: "Bruh Bass Drop (1.3s)",
    bg: "bg-[#F45C9A]/20",
  },
  {
    emoji: "🔥",
    title: "Mass Entry Hype",
    sound: "Tamil Mass Entry (2.1s)",
    bg: "bg-[#A8E6C2]/45",
  },
  {
    emoji: "🥳",
    title: "Baila Party",
    sound: "Sinhala Baila Groove (2.0s)",
    bg: "bg-[#3155E8]/15",
  },
];

const STEP_STYLES = [
  "bg-[#FFD43B] text-[#17172D]",
  "bg-[#F45C9A] text-white",
  "bg-[#A8E6C2] text-[#17172D]",
];

export function HomepageClient() {
  const { t } = useI18n();
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  return (
    <div>
      <HeroSection />
      <StickerStudio />

      {/* Sound sticker examples */}
      <section className="border-t-[3px] border-[#17172D] bg-[#FFF9EC] py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="text-center">
            <span className="sketch-badge gap-1.5 bg-[#FFD43B] px-3 py-1 text-xs font-extrabold text-[#17172D]">
              <Volume2 className="h-3.5 w-3.5" />
              {t.examplesBadge}
            </span>
            <h2 className="mt-3 font-[var(--font-display)] text-3xl font-extrabold text-[#17172D] sm:text-4xl">
              {t.examplesTitle}
            </h2>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {EXAMPLE_STICKERS.map((ex, idx) => (
              <div
                key={ex.title}
                className={`sketch-card flex flex-col items-center p-5 text-center transition-transform hover:-translate-y-1 ${
                  idx % 2 === 0 ? "-rotate-1" : "rotate-1"
                } ${ex.bg}`}
              >
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-[#17172D] bg-white text-5xl shadow-[3px_3px_0px_#17172D]">
                  {ex.emoji}
                </div>
                <h3 className="mt-3 font-[var(--font-display)] text-base font-extrabold text-[#17172D]">
                  {ex.title}
                </h3>
                <p className="mt-1 text-xs font-bold text-[#3155E8]">
                  {ex.sound}
                </p>
                <a
                  href="#studio"
                  className="neo-btn mt-4 inline-flex items-center gap-1 rounded-xl bg-white px-3.5 py-2 text-xs text-[#17172D]"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#F45C9A]" />
                  {t.examplesCta}
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-t-[3px] border-[#17172D] bg-white py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="font-[var(--font-display)] text-3xl font-extrabold text-[#17172D] sm:text-4xl">
              {t.howItWorksTitle}
            </h2>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {t.howSteps.map((step, i) => (
              <div key={step.title} className="neo-card bg-[#FFF9EC] p-6">
                <span
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#17172D] font-[var(--font-display)] text-lg font-extrabold shadow-[2px_2px_0px_#17172D] ${
                    STEP_STYLES[i % STEP_STYLES.length]
                  }`}
                >
                  {i + 1}
                </span>
                <h3 className="mt-4 font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#17172D]/80">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WhatsApp compatibility guide */}
      <section className="border-t-[3px] border-[#17172D] bg-[#3155E8] py-12 text-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#17172D] bg-[#FFD43B] px-3 py-1 text-xs font-extrabold text-[#17172D]">
                <ShieldCheck className="h-3.5 w-3.5" />
                {t.compatBadge}
              </span>
              <h2 className="mt-3 font-[var(--font-display)] text-3xl font-extrabold sm:text-4xl">
                {t.compatibilityTitle}
              </h2>
            </div>
            <Link
              href="/blog/android-ios-whatsapp-native-sticker-handoff-explained"
              className="neo-btn inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs text-[#17172D]"
            >
              <BookOpen className="h-4 w-4 text-[#3155E8]" />
              {t.compatPocBtn}
            </Link>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {t.compatCards.map((card, i) => (
              <div
                key={card.title}
                className="neo-card bg-[#FFF9EC] p-5 text-[#17172D]"
              >
                <div className="flex items-center gap-2 font-[var(--font-display)] text-lg font-extrabold">
                  {i === 0 ? (
                    <Smartphone className="h-5 w-5 text-[#075E54]" />
                  ) : i === 1 ? (
                    <Smartphone className="h-5 w-5 text-[#3155E8]" />
                  ) : (
                    <Laptop className="h-5 w-5 text-[#F45C9A]" />
                  )}
                  {card.title}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#17172D]/85">
                  {card.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Supported Formats & Specs Reference */}
      <section className="border-t-[3px] border-[#17172D] bg-white py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="sketch-badge gap-1.5 bg-[#A8E6C2] px-3 py-1 text-xs font-extrabold text-[#17172D]">
                <FileCode2 className="h-3.5 w-3.5" />
                FORMAT &amp; CODEC SPECIFICATIONS
              </span>
              <h2 className="mt-3 font-[var(--font-display)] text-2xl font-extrabold text-[#17172D] sm:text-3xl">
                Supported Formats, Timing Limits &amp; Output Bundle
              </h2>
            </div>
            <Link
              href="/blog/supported-image-gif-video-audio-formats-guide"
              className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#3155E8] underline"
            >
              Full Codec Reference
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-7 grid gap-5 md:grid-cols-3">
            <div className="neo-card bg-[#FFF9EC] p-5">
              <h3 className="font-[var(--font-display)] text-lg font-extrabold text-[#17172D]">
                1. Visual Inputs (Up to 60 MB)
              </h3>
              <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#17172D]/85 sm:text-sm">
                <li>
                  <strong>Images:</strong> PNG (alpha transparency), JPG, JPEG,
                  and static WebP.
                </li>
                <li>
                  <strong>Animations:</strong> GIF and animated WebP detected
                  automatically.
                </li>
                <li>
                  <strong>Video Clips:</strong> MP4, MOV, and WebM with Contain
                  or Cover crop framing.
                </li>
              </ul>
            </div>

            <div className="neo-card bg-[#FFF9EC] p-5">
              <h3 className="font-[var(--font-display)] text-lg font-extrabold text-[#17172D]">
                2. Sound &amp; Voice (0.4s–10s)
              </h3>
              <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#17172D]/85 sm:text-sm">
                <li>
                  <strong>Sound Library:</strong> 17 copyright-safe Web Audio
                  synthesized presets.
                </li>
                <li>
                  <strong>Uploads:</strong> MP3, WAV, M4A/AAC, OGG, and WebM
                  audio up to 25 MB.
                </li>
                <li>
                  <strong>Voice Mic &amp; DSP:</strong> Live recording with
                  Normal, Chipmunk, Deep &amp; Echo filters.
                </li>
              </ul>
            </div>

            <div className="neo-card bg-[#FFF9EC] p-5">
              <h3 className="font-[var(--font-display)] text-lg font-extrabold text-[#17172D]">
                3. 5 Synchronized Outputs
              </h3>
              <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#17172D]/85 sm:text-sm">
                <li>
                  <strong>sticker.mp4:</strong> 512×512 H.264/AAC clip ready for
                  mobile share menus.
                </li>
                <li>
                  <strong>sticker.webp:</strong> 512×512 adaptive animated WebP
                  compressed ≤ 950 KB.
                </li>
                <li>
                  <strong>Audio &amp; Cover:</strong> 48 kHz Opus OGG, 44.1 kHz
                  MP3, and cover.jpg thumbnail.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Guides & Tutorials Hub */}
      <section className="border-t-[3px] border-[#17172D] bg-[#FFF9EC] py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="sketch-badge gap-1.5 bg-[#F45C9A] px-3 py-1 text-xs font-extrabold text-white">
                <BookOpen className="h-3.5 w-3.5" />
                CREATOR KNOWLEDGE BASE
              </span>
              <h2 className="mt-3 font-[var(--font-display)] text-2xl font-extrabold text-[#17172D] sm:text-3xl">
                Guides, Compression Tips &amp; Troubleshooting
              </h2>
            </div>
            <Link
              href="/blog"
              className="neo-btn inline-flex items-center gap-1.5 rounded-xl bg-[#FFD43B] px-4 py-2 text-xs text-[#17172D]"
            >
              Browse All {BLOG_ARTICLES.length} Guides
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {BLOG_ARTICLES.slice(0, 4).map((article) => (
              <article
                key={article.slug}
                className="neo-card flex flex-col justify-between bg-white p-4"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] font-extrabold text-[#3155E8]">
                    <span>{article.category}</span>
                    <span>{article.readTime}</span>
                  </div>
                  <h3 className="mt-2 font-[var(--font-display)] text-base font-extrabold leading-snug text-[#17172D]">
                    <Link
                      href={`/blog/${article.slug}`}
                      className="hover:text-[#3155E8]"
                    >
                      {article.title}
                    </Link>
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#17172D]/80">
                    {article.description}
                  </p>
                </div>
                <Link
                  href={`/blog/${article.slug}`}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-extrabold text-[#3155E8] underline"
                >
                  Read Guide
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t-[3px] border-[#17172D] bg-white py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="font-[var(--font-display)] text-3xl font-extrabold text-[#17172D] sm:text-4xl">
              {t.faqTitle}
            </h2>
          </div>

          <div className="mt-8 space-y-3">
            {t.faqItems.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={item.question}
                  className="neo-card-sm overflow-hidden bg-[#FFF9EC]"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-[var(--font-display)] text-base font-extrabold text-[#17172D]"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-[#17172D]/15 bg-white px-5 py-3.5 text-sm leading-relaxed text-[#17172D]/85">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/faq"
              className="neo-btn inline-flex items-center gap-1.5 rounded-xl bg-[#FFD43B] px-4 py-2 text-xs text-[#17172D] sm:text-sm"
            >
              Read Full FAQ &amp; Troubleshooting
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="neo-btn inline-flex items-center rounded-xl bg-[#FFF9EC] px-4 py-2 text-xs text-[#17172D] sm:text-sm"
            >
              Ask a Question
            </Link>
          </div>
        </div>
      </section>

      {/* SEO Content */}
      <section className="border-t-[3px] border-[#17172D] bg-[#FFF3D6] py-14">
        <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6">
          <h2 className="font-[var(--font-display)] text-2xl font-extrabold text-[#17172D] sm:text-3xl">
            {t.seoTitle}
          </h2>
          <p className="text-sm leading-relaxed text-[#17172D]/85 sm:text-base">
            {t.seoBody}
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            {t.seoBullets.map((point) => (
              <div
                key={point}
                className="flex items-center gap-2 rounded-xl border-2 border-[#17172D] bg-white px-3.5 py-2.5 text-xs font-extrabold text-[#17172D]"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#075E54]" />
                <span>{point}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
