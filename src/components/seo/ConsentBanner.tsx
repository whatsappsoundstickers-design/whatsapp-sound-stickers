"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie, ShieldCheck } from "lucide-react";

type ConsentState = {
  ad_storage: "granted" | "denied";
  ad_user_data: "granted" | "denied";
  ad_personalization: "granted" | "denied";
  analytics_storage: "granted" | "denied";
};

const STORAGE_KEY = "wss_consent_v2";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function pushConsentUpdate(consent: ConsentState) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag === "function") {
    window.gtag("consent", "update", consent);
  } else {
    window.dataLayer.push(["consent", "update", consent]);
  }
}

export function ConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        setVisible(true);
      } else {
        try {
          const parsed = JSON.parse(saved) as ConsentState;
          pushConsentUpdate(parsed);
        } catch {
          setVisible(true);
        }
      }
    });

    const handleOpen = () => setVisible(true);
    window.addEventListener("open-cookie-consent", handleOpen);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("open-cookie-consent", handleOpen);
    };
  }, []);

  const saveChoice = (acceptAdsAndAnalytics: boolean) => {
    const next: ConsentState = acceptAdsAndAnalytics
      ? {
          ad_storage: "granted",
          ad_user_data: "granted",
          ad_personalization: "granted",
          analytics_storage: "granted",
        }
      : {
          ad_storage: "denied",
          ad_user_data: "denied",
          ad_personalization: "denied",
          analytics_storage: "denied",
        };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    pushConsentUpdate(next);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <aside
      role="dialog"
      aria-label="Cookie and privacy preferences"
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-3xl rounded-2xl border-[2.5px] border-[#17172D] bg-[#FFF9EC] p-4 shadow-[6px_6px_0px_#17172D] sm:p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 font-[var(--font-display)] text-base font-extrabold text-[#17172D]">
            <Cookie className="h-5 w-5 text-[#3155E8]" />
            Privacy & Cookie Preferences
          </div>
          <p className="text-xs leading-relaxed text-[#17172D]/85 sm:text-sm">
            Your sticker media is processed locally in your browser. We use
            essential storage and Google Consent Mode v2 for optional analytics
            and advertising. Read our{" "}
            <Link href="/cookie-policy" className="font-bold underline">
              Cookie Policy
            </Link>{" "}
            and{" "}
            <Link href="/privacy-policy" className="font-bold underline">
              Privacy Policy
            </Link>
            .
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => saveChoice(false)}
            className="neo-btn rounded-xl bg-white px-4 py-2 text-xs text-[#17172D] sm:text-sm"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => saveChoice(true)}
            className="neo-btn inline-flex items-center gap-1.5 rounded-xl bg-[#A8E6C2] px-4 py-2 text-xs text-[#17172D] sm:text-sm"
          >
            <ShieldCheck className="h-4 w-4" />
            Accept All
          </button>
        </div>
      </div>
    </aside>
  );
}
