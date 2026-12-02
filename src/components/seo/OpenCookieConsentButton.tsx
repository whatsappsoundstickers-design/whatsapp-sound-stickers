"use client";

import React from "react";
import { SlidersHorizontal } from "lucide-react";

export function OpenCookieConsentButton() {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new CustomEvent("open-cookie-consent"))}
      className="neo-btn inline-flex items-center gap-2 rounded-xl bg-[#FFD43B] px-4 py-2.5 text-xs text-[#17172D] sm:text-sm"
    >
      <SlidersHorizontal className="h-4 w-4" />
      Open Cookie & Consent Preferences
    </button>
  );
}
