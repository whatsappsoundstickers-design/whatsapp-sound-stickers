"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  DEFAULT_LOCALE,
  LOCALE_META,
  LocaleCode,
  getLocalePath,
  isSupportedLocale,
} from "./locales";
import { UiDictionary, getDictionary } from "./dictionaries";

const STORAGE_KEY = "wss_lang";

interface I18nContextValue {
  locale: LocaleCode;
  dir: "ltr" | "rtl";
  t: UiDictionary;
  switchLocale: (next: LocaleCode) => void;
}

const I18nContext = createContext<I18nContextValue>({
  locale: DEFAULT_LOCALE,
  dir: "ltr",
  t: getDictionary(DEFAULT_LOCALE),
  switchLocale: () => undefined,
});

function detectLocaleFromPath(pathname: string | null): LocaleCode {
  if (!pathname) return DEFAULT_LOCALE;
  const seg = pathname.split("/").filter(Boolean)[0];
  if (seg && isSupportedLocale(seg) && seg !== DEFAULT_LOCALE) {
    return seg;
  }
  return DEFAULT_LOCALE;
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const pathLocale = detectLocaleFromPath(pathname);
  const [locale, setLocale] = useState<LocaleCode>(pathLocale);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      setLocale(pathLocale);
      const meta = LOCALE_META[pathLocale];
      document.documentElement.lang = pathLocale;
      document.documentElement.dir = meta.dir;

      // On root "/", honor persisted non-default language preference if set via switcher
      if (pathname === "/") {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved && isSupportedLocale(saved) && saved !== DEFAULT_LOCALE) {
          router.replace(getLocalePath(saved));
        }
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [pathLocale, pathname, router]);

  const switchLocale = (next: LocaleCode) => {
    window.localStorage.setItem(STORAGE_KEY, next);
    setLocale(next);
    const meta = LOCALE_META[next];
    document.documentElement.lang = next;
    document.documentElement.dir = meta.dir;

    if (pathname === "/" || (pathname && isSupportedLocale(pathname.slice(1)))) {
      router.push(getLocalePath(next));
    }
  };

  return (
    <I18nContext.Provider
      value={{
        locale,
        dir: LOCALE_META[locale].dir,
        t: getDictionary(locale),
        switchLocale,
      }}
    >
      <div dir={LOCALE_META[locale].dir}>{children}</div>
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
