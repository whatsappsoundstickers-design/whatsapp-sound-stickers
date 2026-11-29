"use client";

import React from "react";
import { Globe } from "lucide-react";
import { LOCALE_META, LocaleCode, SUPPORTED_LOCALES } from "@/lib/i18n/locales";
import { useI18n } from "@/lib/i18n/I18nProvider";

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { locale, t, switchLocale } = useI18n();

  return (
    <label className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#17172D] bg-white px-2.5 py-1.5 text-xs font-extrabold text-[#17172D] shadow-[2px_2px_0px_#17172D]">
      <Globe className="h-3.5 w-3.5 shrink-0 text-[#3155E8]" aria-hidden="true" />
      <select
        aria-label={t.languageLabel}
        value={locale}
        onChange={(e) => switchLocale(e.target.value as LocaleCode)}
        className={`cursor-pointer bg-transparent font-extrabold text-[#17172D] focus:outline-none ${
          compact ? "max-w-[92px]" : ""
        }`}
      >
        {SUPPORTED_LOCALES.map((code) => (
          <option key={code} value={code}>
            {LOCALE_META[code].nativeName}
          </option>
        ))}
      </select>
    </label>
  );
}
