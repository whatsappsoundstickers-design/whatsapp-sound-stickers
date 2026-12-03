"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Headphones,
  Lock,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  Volume2,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";

export function HeroSection() {
  const { t } = useI18n();
  const [isPlayingDemo, setIsPlayingDemo] = useState(false);

  const triggerHeroPreview = async () => {
    if (isPlayingDemo) {
      setIsPlayingDemo(false);
      return;
    }

    setIsPlayingDemo(true);
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const now = ctx.currentTime;
        const notes = [440, 587.33, 783.99, 1046.5];
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, now + i * 0.1);
          gain.gain.setValueAtTime(0.001, now + i * 0.1);
          gain.gain.exponentialRampToValueAtTime(0.18, now + i * 0.1 + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.16);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.1);
          osc.stop(now + i * 0.1 + 0.18);
        });
      }
    } catch {
      // Visual demo still animates
    }
    window.setTimeout(() => setIsPlayingDemo(false), 1600);
  };

  return (
    <section className="bg-electric-grid relative overflow-hidden border-b-[3px] border-[#17172D] pb-14 pt-8 text-white sm:pb-18 sm:pt-10">
      {/* Sketchy floating comic doodle stars */}
      <svg
        aria-hidden="true"
        viewBox="0 0 80 80"
        className="pointer-events-none absolute left-6 top-14 hidden h-14 w-14 text-[#FFD43B]/80 lg:block"
      >
        <path
          d="M40 6 L47 30 L72 34 L51 48 L58 72 L40 57 L22 72 L29 48 L8 34 L33 30 Z"
          fill="currentColor"
          stroke="#17172D"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      </svg>

      <div className="mx-auto grid max-w-5xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-6">
        {/* Left playful hero */}
        <div className="min-w-0 lg:col-span-7">
          <div className="sketch-badge max-w-full rotate-0 bg-[#FFF9EC] px-3 py-1.5 text-[11px] font-extrabold text-[#17172D] sm:-rotate-1 sm:px-3.5 sm:text-xs">
            <span className="mr-2 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F45C9A] text-white">
              <Volume2 className="h-3 w-3" />
            </span>
            <span className="truncate sm:whitespace-normal">{t.heroBadge}</span>
          </div>

          <h1 className="hero-text-shadow mt-5 font-[var(--font-display)] text-[2rem] font-extrabold uppercase leading-[1.03] tracking-tight text-white sm:text-6xl sm:leading-[0.98]">
            {t.heroTitlePre}
            <span className="relative inline-block text-[#FFD43B]">
              {t.heroTitleHighlight}
              {/* Hand-drawn sketchy underline */}
              <svg
                aria-hidden="true"
                viewBox="0 0 300 18"
                className="mt-0.5 h-3 w-full text-[#F45C9A]"
                preserveAspectRatio="none"
              >
                <path
                  d="M4 11 Q 75 2, 150 10 T 296 8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            {t.heroTitlePost}
          </h1>

          <p className="mt-4 max-w-xl text-sm font-medium leading-relaxed text-[#FFF9EC]/95 sm:text-lg">
            {t.heroSubtitle}
          </p>

          {/* Big joyful CTAs */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
            <Link
              href="#studio"
              className="neo-btn inline-flex items-center justify-center gap-2 rounded-2xl bg-[#FFD43B] px-5 py-3 text-base text-[#17172D] sm:px-6 sm:py-3.5 sm:text-lg"
            >
              <Sparkles className="h-5 w-5" />
              {t.heroPrimaryCta}
            </Link>
            <Link
              href="#sounds"
              className="neo-btn inline-flex items-center justify-center gap-2 rounded-2xl bg-[#FFF9EC] px-5 py-3 text-base text-[#17172D] sm:py-3.5"
            >
              <Headphones className="h-5 w-5 text-[#F45C9A]" />
              {t.heroSecondaryCta}
            </Link>
          </div>

          {/* Bold Uniqueness Callout: Zero WhatsApp Login / QR Required */}
          <div className="mt-5 rounded-2xl border-2 border-[#17172D] bg-[#FFF9EC] px-4 py-3 text-[#17172D] shadow-[3px_3px_0px_#17172D]">
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#17172D]/20 bg-[#A8E6C2] text-[#075E54]">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <div>
                <p className="font-[var(--font-display)] text-sm font-extrabold leading-snug text-[#17172D] sm:text-base">
                  {t.noLoginBannerTitle}
                </p>
                <p className="mt-0.5 text-xs font-medium leading-relaxed text-[#17172D]/80">
                  {t.noLoginBannerDesc}
                </p>
              </div>
            </div>
          </div>

          {/* 3 Clean friendly badges */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            <span className="sketch-badge gap-1.5 bg-[#FFD43B] px-2.5 py-1 text-[11px] font-extrabold text-[#17172D]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {t.trustNoSignup}
            </span>
            <span className="sketch-badge gap-1.5 bg-[#A8E6C2] px-2.5 py-1 text-[11px] font-extrabold text-[#17172D]">
              <Lock className="h-3.5 w-3.5" />
              {t.trustPrivate}
            </span>
            <span className="sketch-badge gap-1.5 bg-[#F45C9A] px-2.5 py-1 text-[11px] font-extrabold text-white">
              {t.trustDuration}
            </span>
          </div>
        </div>

        {/* Right visual: Sketchy floating sticker + WhatsApp phone mockup */}
        <div className="relative mx-auto flex w-full max-w-[290px] min-w-0 items-center justify-center sm:max-w-md lg:col-span-5 lg:max-w-none">
          {/* Floating Sticker Doodle Card */}
          <div className="animate-float-sticker neo-card-sm absolute -left-2 bottom-8 z-20 hidden w-44 bg-[#FFF9EC] p-2.5 text-[#17172D] sm:block lg:-left-6">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="rounded-full border border-[#17172D] bg-[#A8E6C2] px-2 py-0.5 text-[10px] font-extrabold">
                BOING! 🔊
              </span>
              <span className="text-[10px] font-extrabold text-[#3155E8]">
                0:03
              </span>
            </div>
            <div className="flex h-20 items-center justify-center rounded-xl border-2 border-[#17172D] bg-[#FFD43B]">
              <span
                className={`text-5xl transition-transform ${
                  isPlayingDemo ? "scale-125 -rotate-6" : ""
                }`}
                role="img"
                aria-label="Shocked cat"
              >
                🙀
              </span>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={triggerHeroPreview}
                aria-label="Play floating sticker sound"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#17172D] bg-[#F45C9A] text-white"
              >
                {isPlayingDemo ? (
                  <Pause className="h-3 w-3" />
                ) : (
                  <Play className="h-3 w-3 fill-current" />
                )}
              </button>
              <div className="flex h-3.5 flex-1 items-end gap-0.5">
                {[45, 90, 60, 100, 70, 95, 40, 85, 65, 90].map((h, idx) => (
                  <span
                    key={idx}
                    style={{ height: `${h}%`, animationDelay: `${idx * 70}ms` }}
                    className={`flex-1 rounded-full bg-[#17172D] ${
                      isPlayingDemo ? "animate-wave-bar" : ""
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* WhatsApp Phone Mockup */}
          <div className="w-full max-w-[285px] rotate-0 rounded-[2.2rem] border-[4px] border-[#17172D] bg-[#17172D] p-2.5 shadow-[6px_6px_0px_#17172D] sm:w-[300px] sm:max-w-none sm:rotate-1 sm:shadow-[8px_8px_0px_#17172D]">
            <div className="overflow-hidden rounded-[1.65rem] border-2 border-[#17172D] bg-[#EFEAE2]">
              <div className="flex items-center justify-between bg-[#075E54] px-4 py-2.5 text-white">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/40 bg-[#FFD43B] text-sm font-extrabold text-[#17172D]">
                    M
                  </div>
                  <div>
                    <p className="text-sm font-bold leading-none">Bestie</p>
                    <p className="mt-0.5 text-[11px] text-[#A8E6C2]">online</p>
                  </div>
                </div>
                <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold">
                  Tap sticker!
                </span>
              </div>

              <div className="space-y-3 bg-[#EFEAE2] p-3.5 text-[#17172D]">
                <div className="max-w-[85%] rounded-2xl rounded-tl-sm border border-black/10 bg-white px-3 py-2 text-xs shadow-xs">
                  <p>Wait did you seriously put your own voice on a cat?! 😂</p>
                </div>

                {/* Interactive Sound Sticker Bubble */}
                <div className="ml-auto flex w-fit flex-col items-end">
                  <button
                    type="button"
                    onClick={triggerHeroPreview}
                    aria-label="Play example WhatsApp sound sticker"
                    className="group relative flex flex-col items-center rounded-2xl border-2 border-[#17172D] bg-[#D9FDD3] p-2.5 shadow-[3px_3px_0px_#17172D] transition-transform hover:scale-[1.03]"
                  >
                    <div className="relative flex h-24 w-24 items-center justify-center rounded-xl bg-white/80">
                      <span
                        className={`text-6xl transition-transform ${
                          isPlayingDemo
                            ? "scale-125 rotate-6"
                            : "group-hover:scale-110"
                        }`}
                        role="img"
                        aria-label="Laughing cat sticker"
                      >
                        😸
                      </span>
                      <span className="absolute -bottom-2 -right-2 flex items-center gap-1 rounded-full border-2 border-[#17172D] bg-[#F45C9A] px-2 py-0.5 text-[10px] font-extrabold text-white shadow-[2px_2px_0px_#17172D]">
                        {isPlayingDemo ? (
                          <Pause className="h-3 w-3" />
                        ) : (
                          <Volume2 className="h-3 w-3" />
                        )}
                        {isPlayingDemo ? "SQUEAK!" : "PLAY"}
                      </span>
                    </div>

                    <div className="mt-2.5 flex w-full items-center gap-1.5 rounded-full border border-[#17172D]/25 bg-white/90 px-2 py-1">
                      <Volume2 className="h-3 w-3 text-[#075E54]" />
                      <div className="flex h-3 flex-1 items-end gap-0.5">
                        {[40, 90, 55, 100, 75, 50, 85, 65].map((h, i) => (
                          <span
                            key={i}
                            style={{
                              height: `${h}%`,
                              animationDelay: `${i * 80}ms`,
                            }}
                            className={`flex-1 rounded-full bg-[#075E54] ${
                              isPlayingDemo ? "animate-wave-bar" : ""
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[10px] font-bold text-[#075E54]">
                        0:03
                      </span>
                    </div>
                  </button>
                </div>

                <div className="max-w-[82%] rounded-2xl rounded-tl-sm border border-black/10 bg-white px-3 py-2 text-xs shadow-xs">
                  <p>OMG send me the link I need this rn 🔥</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
