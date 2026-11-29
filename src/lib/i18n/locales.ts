export const SUPPORTED_LOCALES = [
  "en",
  "es",
  "pt",
  "ta",
  "si",
  "hi",
  "ar",
] as const;

export type LocaleCode = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: LocaleCode = "en";

export const NON_DEFAULT_LOCALES: ReadonlyArray<Exclude<LocaleCode, "en">> = [
  "es",
  "pt",
  "ta",
  "si",
  "hi",
  "ar",
];

export const LOCALE_META: Record<
  LocaleCode,
  { nativeName: string; englishName: string; dir: "ltr" | "rtl" }
> = {
  en: { nativeName: "English", englishName: "English", dir: "ltr" },
  es: { nativeName: "Español", englishName: "Spanish", dir: "ltr" },
  pt: { nativeName: "Português", englishName: "Portuguese", dir: "ltr" },
  ta: { nativeName: "தமிழ்", englishName: "Tamil", dir: "ltr" },
  si: { nativeName: "සිංහල", englishName: "Sinhala", dir: "ltr" },
  hi: { nativeName: "हिन्दी", englishName: "Hindi", dir: "ltr" },
  ar: { nativeName: "العربية", englishName: "Arabic", dir: "rtl" },
};

export function isSupportedLocale(val: string): val is LocaleCode {
  return (SUPPORTED_LOCALES as readonly string[]).includes(val);
}

export function getLocalePath(locale: LocaleCode, subPath = ""): string {
  const clean = subPath.startsWith("/") ? subPath : subPath ? `/${subPath}` : "";
  if (locale === DEFAULT_LOCALE) {
    return clean || "/";
  }
  return `/${locale}${clean}`;
}
