import type { Metadata } from "next";
import { HomepageClient } from "@/components/home/HomepageClient";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { SITE_CONFIG } from "@/lib/seo/site-config";
import { buildHomeAlternates } from "@/lib/seo/hreflang";

export const metadata: Metadata = {
  alternates: buildHomeAlternates("en"),
};

export default function HomePage() {
  const enDict = getDictionary("en");
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: SITE_CONFIG.brandName,
      alternateName: SITE_CONFIG.shortName,
      url: SITE_CONFIG.url,
      email: SITE_CONFIG.email,
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: SITE_CONFIG.email,
        url: `${SITE_CONFIG.url}/contact`,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_CONFIG.shortName,
      description: SITE_CONFIG.description,
      url: SITE_CONFIG.url,
    },
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: SITE_CONFIG.shortName,
      url: SITE_CONFIG.url,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Any",
      browserRequirements:
        "Modern browser with HTML5 Canvas, Web Audio API, and WebAssembly support",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      description: SITE_CONFIG.description,
    },
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: "How to Create a WhatsApp Sound Sticker in Your Browser",
      step: [
        {
          "@type": "HowToStep",
          name: "Choose an image, GIF or video",
          text: "Drop, browse, or paste a PNG, JPG, WebP, GIF, MP4, MOV, or WebM file.",
        },
        {
          "@type": "HowToStep",
          name: "Add sound or record voice",
          text: "Pick a built-in synthesized sound preset, upload MP3/WAV/M4A/OGG, or record up to 10 seconds with your microphone.",
        },
        {
          "@type": "HowToStep",
          name: "Trim, preview and export",
          text: "Adjust start/end timing, apply voice effects, preview synced playback, and export MP4, WebP, OGG, MP3, and JPG.",
        },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: enDict.faqItems.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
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
