"use client";

import React from "react";
import Link from "next/link";
import { ArrowDown, BookOpen, Laptop, Smartphone } from "lucide-react";

export function QuickGuideBar() {
  return (
    <div className="mb-4 flex flex-col justify-between gap-3 rounded-2xl border-2 border-[#17172D] bg-[#FFF9EC] px-4 py-3 shadow-[4px_4px_0px_#17172D] sm:flex-row sm:items-center sm:px-5">
      <div className="flex min-w-0 items-start gap-3 sm:items-center">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#17172D] bg-[#A8E6C2] text-[#075E54] sm:mt-0">
          <BookOpen className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-[#17172D] bg-[#FFD43B] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#17172D]">
              Quick Guide
            </span>
            <span className="text-[11px] font-bold text-[#075E54]">
              Mobile &amp; Desktop Guides
            </span>
          </div>
          <p className="mt-1 font-[var(--font-display)] text-sm font-extrabold text-[#17172D] sm:text-base">
            See how to create &amp; send Audio Stickers step by step
          </p>
          <p className="text-xs font-medium text-[#17172D]/70">
            Zero WhatsApp login or QR scan needed — create privately in your browser.
          </p>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <Link
          href="/blog/android-ios-whatsapp-native-sticker-handoff-explained"
          className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#17172D] bg-[#A8E6C2] px-3 py-2 text-xs font-extrabold text-[#17172D] shadow-[2px_2px_0px_#17172D] transition-transform hover:-translate-y-0.5"
        >
          <Smartphone className="h-3.5 w-3.5 text-[#075E54]" />
          Mobile Guide
        </Link>
        <Link
          href="/blog/how-to-make-whatsapp-sound-stickers-browser"
          className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#17172D] bg-[#3155E8] px-3 py-2 text-xs font-extrabold text-white shadow-[2px_2px_0px_#17172D] transition-transform hover:-translate-y-0.5"
        >
          <Laptop className="h-3.5 w-3.5" />
          Desktop Guide
        </Link>
        <a
          href="#how-it-works"
          className="inline-flex items-center gap-1 rounded-xl border-2 border-[#17172D] bg-white px-3 py-2 text-xs font-extrabold text-[#17172D] shadow-[2px_2px_0px_#17172D] transition-transform hover:-translate-y-0.5"
        >
          Steps
          <ArrowDown className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}
