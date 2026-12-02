"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie, ShieldCheck, X } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";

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
  const { t } = useI18n();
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
      aria-label={t.consentTitle}
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-3xl rounded-2xl border-[2.5px] border-[#17172D] bg-[#FFF9EC] p-4 shadow-[6px_6px_0px_#17172D] sm:p-5"
    >
      <button
        type="button"
        onClick={() => saveChoice(false)}
        aria-label={t.consentEssential}
        className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-lg border border-[#17172D]/30 bg-white text-[#17172D] hover:bg-[#FFD43B]"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="flex flex-col gap-4 pr-8 sm:flex-row sm:items-center sm:justify-between sm:pr-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 font-[var(--font-display)] text-base font-extrabold text-[#17172D]">
            <Cookie className="h-5 w-5 text-[#3155E8]" />
            {t.consentTitle}
          </div>
          <p className="text-xs leading-relaxed text-[#17172D]/85 sm:text-sm">
            {t.consentDesc}{" "}
            <Link href="/cookie-policy" className="font-bold underline">
              {t.footerCookies}
            </Link>{" "}
            •{" "}
            <Link href="/privacy-policy" className="font-bold underline">
              {t.footerPrivacy}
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
            {t.consentEssential}
          </button>
          <button
            type="button"
            onClick={() => saveChoice(true)}
            className="neo-btn inline-flex items-center gap-1.5 rounded-xl bg-[#A8E6C2] px-4 py-2 text-xs text-[#17172D] sm:text-sm"
          >
            <ShieldCheck className="h-4 w-4" />
            {t.consentAcceptAll}
          </button>
        </div>
      </div>
    </aside>
  );
}
