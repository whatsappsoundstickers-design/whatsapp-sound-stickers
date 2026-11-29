import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HomepageClient } from "@/components/home/HomepageClient";
import { SITE_CONFIG } from "@/lib/seo/site-config";
import {
  NON_DEFAULT_LOCALES,
  isSupportedLocale,
} from "@/lib/i18n/locales";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { buildHomeAlternates } from "@/lib/seo/hreflang";

export function generateStaticParams() {
  return NON_DEFAULT_LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isSupportedLocale(lang) || lang === "en") {
    return { title: "Not Found" };
  }
  const dict = getDictionary(lang);
  return {
    title: dict.metaTitle,
    description: dict.metaDescription,
    alternates: buildHomeAlternates(lang),
    openGraph: {
      title: dict.metaTitle,
      description: dict.metaDescription,
      url: `${SITE_CONFIG.url}/${lang}`,
    },
  };
}

export default async function LocalizedHomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isSupportedLocale(lang) || lang === "en") {
    notFound();
  }

  const dict = getDictionary(lang);
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: SITE_CONFIG.shortName,
      inLanguage: lang,
      url: `${SITE_CONFIG.url}/${lang}`,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Any",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      description: dict.metaDescription,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: dict.faqItems.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomepageClient />
    </>
  );
}
