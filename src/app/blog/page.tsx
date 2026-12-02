import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Sparkles } from "lucide-react";
import { BLOG_ARTICLES } from "@/lib/seo/content-data";
import { SITE_CONFIG } from "@/lib/seo/site-config";
import { BlogFilterGrid } from "@/components/blog/BlogFilterGrid";

export const metadata: Metadata = {
  title: "Guides, Tutorials & Audio Sticker Knowledge Base",
  description:
    "In-depth tutorials, format references, adaptive WebP compression notes, browser troubleshooting, and Android/iOS compatibility guides for WhatsApp sound stickers.",
  alternates: { canonical: "/blog" },
};

export default function BlogIndexPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${SITE_CONFIG.shortName} Guides & Tutorials`,
    url: `${SITE_CONFIG.url}/blog`,
    description:
      "Practical tutorials, media codec references, and compatibility guides for browser-based sound sticker creation.",
    numberOfItems: BLOG_ARTICLES.length,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="neo-card mb-8 bg-white p-6 sm:p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#17172D] bg-[#F45C9A] px-3 py-1 text-xs font-extrabold uppercase text-white">
            <BookOpen className="h-3.5 w-3.5" />
            Guides &amp; Knowledge Base
          </span>
          <h1 className="mt-3 font-[var(--font-display)] text-3xl font-extrabold text-[#17172D] sm:text-4xl">
            Sound Sticker Guides &amp; Technical Tutorials
          </h1>
          <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-[#17172D]/85 sm:text-base">
            Practical tutorials, format specs, optimization deep dives, and
            honest Android, iPhone, and desktop compatibility guides written for
            creators using our local FFmpeg WebAssembly studio. Whether you are
            trimming a 2-second sound meme, compressing animated WebP frames
            below 950 KB, or diagnosing Safari playback permissions, filter
            articles by topic below to explore step-by-step instructions.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/#studio"
              className="neo-btn inline-flex items-center gap-1.5 rounded-xl bg-[#FFD43B] px-4 py-2 text-xs text-[#17172D] sm:text-sm"
            >
              <Sparkles className="h-4 w-4" />
              Open Sound Sticker Studio
            </Link>
            <Link
              href="/faq"
              className="neo-btn inline-flex items-center rounded-xl bg-[#FFF9EC] px-4 py-2 text-xs text-[#17172D] sm:text-sm"
            >
              Browse Full FAQ
            </Link>
          </div>
        </div>

        <BlogFilterGrid articles={BLOG_ARTICLES} />
      </div>
    </>
  );
}
