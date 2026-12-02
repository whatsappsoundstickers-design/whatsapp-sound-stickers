import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { BLOG_ARTICLES } from "@/lib/seo/content-data";
import { EditorialPage } from "@/components/seo/EditorialPage";
import { SITE_CONFIG } from "@/lib/seo/site-config";

export function generateStaticParams() {
  return BLOG_ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = BLOG_ARTICLES.find((a) => a.slug === slug);
  if (!article) return { title: "Guide Not Found" };
  return {
    title: article.title,
    description: article.description,
    alternates: { canonical: `/blog/${article.slug}` },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.description,
      url: `${SITE_CONFIG.url}/blog/${article.slug}`,
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
    },
  };
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = BLOG_ARTICLES.find((a) => a.slug === slug);
  if (!article) notFound();

  const related = BLOG_ARTICLES.filter((a) => a.slug !== article.slug).slice(
    0,
    3
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.description,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_CONFIG.url}/blog/${article.slug}`,
    },
    image: `${SITE_CONFIG.url}/opengraph-image`,
    author: {
      "@type": "Organization",
      name: `${SITE_CONFIG.shortName} Editorial Team`,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_CONFIG.brandName,
      url: SITE_CONFIG.url,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto max-w-4xl px-4 pt-6 sm:px-6">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#3155E8] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          All Guides &amp; Tutorials
        </Link>
      </div>

      <EditorialPage
        badge={`${article.category} • ${article.readTime}`}
        title={article.title}
        subtitle={`Written by ${SITE_CONFIG.shortName} Editorial Team • Published ${article.publishedAt} • Updated ${article.updatedAt}`}
      >
        <p className="text-base font-medium text-[#17172D]">
          {article.description}
        </p>

        <div className="rounded-2xl border-2 border-[#17172D] bg-[#FFF9EC] p-4 sm:p-5">
          <p className="font-[var(--font-display)] text-sm font-extrabold uppercase tracking-wide text-[#3155E8]">
            Key Takeaways
          </p>
          <ul className="mt-2.5 space-y-2 text-sm text-[#17172D]/90">
            {article.keyTakeaways.map((point) => (
              <li key={point} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#075E54]" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        {article.sections.map((sec) => (
          <section key={sec.heading} className="space-y-3 pt-2">
            <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
              {sec.heading}
            </h2>
            {sec.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            {sec.bullets && sec.bullets.length > 0 && (
              <ul className="list-disc space-y-1.5 pl-5 text-sm text-[#17172D]/85">
                {sec.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            )}
          </section>
        ))}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-[#17172D] bg-[#3155E8] p-5 text-white">
          <div className="max-w-lg">
            <p className="font-[var(--font-display)] text-lg font-extrabold">
              Try these settings in SoundStickers Studio
            </p>
            <p className="mt-1 text-xs text-white/90 sm:text-sm">
              100% browser-based local FFmpeg WebAssembly processing with zero
              account sign-up required.
            </p>
          </div>
          <Link
            href="/#studio"
            className="neo-btn inline-flex items-center gap-1.5 rounded-xl bg-[#FFD43B] px-4 py-2.5 text-xs text-[#17172D] sm:text-sm"
          >
            <Sparkles className="h-4 w-4" />
            Launch Sticker Studio
          </Link>
        </div>

        <section className="space-y-3 border-t-2 border-dashed border-[#17172D]/20 pt-5">
          <h2 className="font-[var(--font-display)] text-lg font-extrabold text-[#17172D]">
            Related Guides
          </h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {related.map((rel) => (
              <Link
                key={rel.slug}
                href={`/blog/${rel.slug}`}
                className="flex flex-col justify-between rounded-xl border-2 border-[#17172D] bg-[#FFF9EC] p-3.5 transition-colors hover:bg-[#FFD43B]/30"
              >
                <div>
                  <span className="text-[11px] font-extrabold uppercase text-[#3155E8]">
                    {rel.category}
                  </span>
                  <p className="mt-1 font-[var(--font-display)] text-sm font-extrabold leading-snug text-[#17172D]">
                    {rel.title}
                  </p>
                </div>
                <span className="mt-2 inline-flex items-center gap-1 text-xs font-extrabold text-[#17172D]">
                  Read
                  <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </EditorialPage>
    </>
  );
}
