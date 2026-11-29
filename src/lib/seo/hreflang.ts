import {
  DEFAULT_LOCALE,
  LocaleCode,
  SUPPORTED_LOCALES,
  getLocalePath,
} from "@/lib/i18n/locales";
import { SITE_CONFIG } from "./site-config";

export function buildHomeAlternates(activeLocale: LocaleCode) {
  const languages: Record<string, string> = {
    "x-default": `${SITE_CONFIG.url}/`,
  };
  for (const code of SUPPORTED_LOCALES) {
    languages[code] = `${SITE_CONFIG.url}${getLocalePath(code)}`;
  }

  return {
    canonical:
      activeLocale === DEFAULT_LOCALE
        ? "/"
        : getLocalePath(activeLocale),
    languages,
  };
}
