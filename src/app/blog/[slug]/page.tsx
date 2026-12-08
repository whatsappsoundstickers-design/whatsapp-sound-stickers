import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Lightbulb,
  Sparkles,
} from "lucide-react";
import { BLOG_ARTICLES } from "@/lib/seo/content-data";
import { EditorialPage } from "@/components/seo/EditorialPage";
import { SITE_CONFIG } from "@/lib/seo/site-config";

function resolveSectionId(
  explicitId: string | undefined,
  heading: string,
  idx: number
): string {
  if (explicitId && explicitId.trim()) return explicitId.trim();
  const slug = heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return slug || `section-${idx + 1}`;
}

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
  const resolvedTitle = article.metaTitle || article.title;
  const resolvedDescription = article.metaDescription || article.description;
  const keywords = [
    ...(article.primaryKeyword ? [article.primaryKeyword] : []),
    ...(article.secondaryKeywords || []),
  ];

  return {
    title: resolvedTitle,
    description: resolvedDescription,
    ...(keywords.length > 0 ? { keywords } : {}),
    alternates: { canonical: `/blog/${article.slug}` },
    openGraph: {
      type: "article",
      title: resolvedTitle,
      description: resolvedDescription,
      url: `${SITE_CONFIG.url}/blog/${article.slug}`,
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      ...(article.image
        ? {
            images: [
              {
                url: `${SITE_CONFIG.url}${article.image}`,
                alt: article.imageAlt || resolvedTitle,
              },
            ],
          }
        : {}),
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

  const related = article.relatedSlugs?.length
    ? article.relatedSlugs
        .map((relSlug) => BLOG_ARTICLES.find((a) => a.slug === relSlug))
        .filter((a): a is NonNullable<typeof a> => Boolean(a))
    : BLOG_ARTICLES.filter((a) => a.slug !== article.slug).slice(0, 3);

  const blogPostingJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.metaDescription || article.description,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_CONFIG.url}/blog/${article.slug}`,
    },
    image: article.image
      ? `${SITE_CONFIG.url}${article.image}`
      : `${SITE_CONFIG.url}/opengraph-image`,
    author: {
      "@type": "Person",
      name: SITE_CONFIG.author.name,
      url: `${SITE_CONFIG.url}/about`,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_CONFIG.brandName,
      url: SITE_CONFIG.url,
    },
  };

  const faqJsonLd = article.faqs?.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: article.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.a,
          },
        })),
      }
    : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostingJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}
      <div className="mx-auto max-w-4xl px-4 pt-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#3155E8] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            All Guides &amp; Tutorials
          </Link>
          <Link
            href="/#studio"
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#17172D] bg-[#FFD43B] px-3 py-1 text-xs font-extrabold text-[#17172D] hover:bg-[#f5c828]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Open Studio
          </Link>
        </div>

        <nav
          aria-label="In this guide"
          className="mt-3 flex flex-wrap items-center gap-1.5 rounded-2xl border-2 border-[#17172D] bg-[#FFF9EC] p-2.5 text-xs"
        >
          <span className="shrink-0 px-1.5 font-extrabold uppercase tracking-wide text-[#17172D]/60">
            In this guide:
          </span>
          {article.sections.map((sec, idx) => {
            const secId = resolveSectionId(sec.id, sec.heading, idx);
            return (
              <a
                key={secId}
                href={`#${secId}`}
                className="shrink-0 rounded-full border border-[#17172D]/15 bg-white px-3 py-1 font-bold text-[#17172D] transition-colors hover:bg-[#FFD43B]/45"
              >
                {idx + 1}.{" "}
                {sec.heading.length > 34
                  ? `${sec.heading.slice(0, 32)}…`
                  : sec.heading}
              </a>
            );
          })}
          {article.faqs?.length ? (
            <a
              href="#guide-faqs"
              className="shrink-0 rounded-full border border-[#17172D]/15 bg-white px-3 py-1 font-bold text-[#17172D] transition-colors hover:bg-[#FFD43B]/45"
            >
              FAQs
            </a>
          ) : null}
        </nav>
      </div>

      <EditorialPage
        badge={`${article.category} • ${article.readTime}`}
        title={article.title}
        subtitle={`Written by ${SITE_CONFIG.shortName} Editorial Team • Published ${article.publishedAt} • Updated ${article.updatedAt}`}
      >
        {article.intro?.length ? (
          <div className="space-y-3 text-base leading-relaxed text-[#17172D]/90">
            {article.intro.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        ) : (
          <p className="text-base font-medium text-[#17172D]">
            {article.description}
          </p>
        )}

        {article.image && (
          <div className="overflow-hidden rounded-2xl border-2 border-[#17172D] bg-[#FFF9EC] p-2 shadow-[4px_4px_0px_#17172D]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={article.image}
              alt={article.imageAlt || article.title}
              className="h-auto w-full rounded-xl"
            />
          </div>
        )}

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

        {article.sections.map((sec, idx) => {
          const secId = resolveSectionId(sec.id, sec.heading, idx);
          return (
          <section
            key={secId}
            id={secId}
            className="space-y-3 scroll-mt-24 pt-2"
          >
            <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D] sm:text-2xl">
              {sec.heading}
            </h2>
            {sec.paragraphs.map((p, i) => (
              <p key={i} className="leading-relaxed text-[#17172D]/85">
                {p}
              </p>
            ))}

            {sec.bullets && sec.bullets.length > 0 && (
              <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[#17172D]/85">
                {sec.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            )}

            {sec.numberedSteps && sec.numberedSteps.length > 0 && (
              <ol className="space-y-2.5 pt-1 text-sm leading-relaxed text-[#17172D]/90">
                {sec.numberedSteps.map((step, idx) => (
                  <li
                    key={step}
                    className="flex items-start gap-3 rounded-xl border border-[#17172D]/15 bg-[#FFF9EC]/75 p-3"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3155E8] text-xs font-extrabold text-white">
                      {idx + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            )}

            {sec.table && (
              <div className="overflow-x-auto rounded-2xl border-2 border-[#17172D] bg-white">
                <table className="w-full border-collapse text-left text-xs sm:text-sm">
                  <caption className="border-b border-[#17172D]/15 bg-[#FFF9EC] px-4 py-2.5 text-left font-[var(--font-display)] text-xs font-extrabold uppercase tracking-wide text-[#17172D]">
                    {sec.table.caption}
                  </caption>
                  <thead>
                    <tr className="border-b-2 border-[#17172D]/20 bg-[#FFFDF8]">
                      {sec.table.headers.map((head) => (
                        <th
                          key={head}
                          className="px-4 py-2.5 font-[var(--font-display)] font-extrabold text-[#17172D]"
                        >
                          {head}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {sec.table.rows.map((row, rIdx) => (
                      <tr
                        key={rIdx}
                        className="border-t border-[#17172D]/10 odd:bg-white even:bg-[#FFF9EC]/45"
                      >
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={`px-4 py-2.5 align-top leading-relaxed ${
                              cIdx === 0
                                ? "font-bold text-[#17172D]"
                                : "text-[#17172D]/85"
                            }`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {sec.subsections && sec.subsections.length > 0 && (
              <div className="space-y-4 pt-1">
                {sec.subsections.map((sub) => (
                  <div
                    key={sub.h3}
                    className="space-y-2.5 rounded-2xl border border-[#17172D]/15 bg-[#FFFDF8] p-4"
                  >
                    <h3 className="font-[var(--font-display)] text-lg font-extrabold text-[#17172D]">
                      {sub.h3}
                    </h3>
                    {sub.paragraphs.map((sp, sIdx) => (
                      <p
                        key={sIdx}
                        className="text-sm leading-relaxed text-[#17172D]/85"
                      >
                        {sp}
                      </p>
                    ))}
                    {sub.bullets && sub.bullets.length > 0 && (
                      <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[#17172D]/85">
                        {sub.bullets.map((sb) => (
                          <li key={sb}>{sb}</li>
                        ))}
                      </ul>
                    )}
                    {sub.numberedSteps && sub.numberedSteps.length > 0 && (
                      <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-[#17172D]/85">
                        {sub.numberedSteps.map((ss) => (
                          <li key={ss}>{ss}</li>
                        ))}
                      </ol>
                    )}
                    {sub.h4Blocks && sub.h4Blocks.length > 0 && (
                      <div className="grid gap-3 pt-1 sm:grid-cols-2">
                        {sub.h4Blocks.map((block) => (
                          <div
                            key={block.h4}
                            className="rounded-xl border border-[#17172D]/12 bg-white p-3"
                          >
                            <h4 className="font-[var(--font-display)] text-sm font-extrabold text-[#17172D]">
                              {block.h4}
                            </h4>
                            <p className="mt-1 text-xs leading-relaxed text-[#17172D]/80">
                              {block.body}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {sec.tip && (
              <div className="rounded-2xl border-2 border-[#17172D] bg-[#A8E6C2]/35 p-4">
                <div className="flex items-start gap-2.5">
                  <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-[#075E54]" />
                  <div>
                    <p className="font-[var(--font-display)] text-sm font-extrabold text-[#17172D]">
                      {sec.tip.title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#17172D]/85 sm:text-sm">
                      {sec.tip.body}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </section>
          );
        })}

        {article.faqs && article.faqs.length > 0 && (
          <section id="guide-faqs" className="space-y-3 scroll-mt-24 pt-2">
            <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D] sm:text-2xl">
              Frequently Asked Questions
            </h2>
            <div className="space-y-2.5">
              {article.faqs.map((faq, idx) => (
                <details
                  key={faq.q}
                  open={idx === 0}
                  className="group rounded-2xl border-2 border-[#17172D] bg-[#FFF9EC] open:bg-white"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 font-[var(--font-display)] text-sm font-extrabold text-[#17172D] sm:text-base">
                    <span>{faq.q}</span>
                    <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="border-t border-[#17172D]/15 px-4 py-3 text-sm leading-relaxed text-[#17172D]/85">
                    {faq.a}
                  </div>
                </details>
              ))}
            </div>
          </section>
        )}

        {article.conclusion && article.conclusion.length > 0 && (
          <section className="space-y-3 pt-2">
            <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D] sm:text-2xl">
              Final Wrap-Up
            </h2>
            {article.conclusion.map((p, i) => (
              <p key={i} className="leading-relaxed text-[#17172D]/85">
                {p}
              </p>
            ))}
          </section>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-[#17172D] bg-[#3155E8] p-5 text-white">
          <div className="max-w-lg">
            <p className="font-[var(--font-display)] text-lg font-extrabold">
              {article.cta?.heading || "Try these settings in SoundStickers Studio"}
            </p>
            <p className="mt-1 text-xs text-white/90 sm:text-sm">
              {article.cta?.body ||
                "100% browser-based local FFmpeg WebAssembly processing with zero account sign-up required."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href={article.cta?.primaryHref || "/#studio"}
              className="neo-btn inline-flex items-center gap-1.5 rounded-xl bg-[#FFD43B] px-4 py-2.5 text-xs text-[#17172D] sm:text-sm"
            >
              <Sparkles className="h-4 w-4" />
              {article.cta?.primaryLabel || "Launch Sticker Studio"}
            </Link>
            {article.cta?.secondaryLabel && article.cta?.secondaryHref && (
              <Link
                href={article.cta.secondaryHref}
                className="neo-btn inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs text-[#17172D] sm:text-sm"
              >
                {article.cta.secondaryLabel}
              </Link>
            )}
          </div>
        </div>

        <aside className="mt-6 rounded-2xl border-2 border-[#17172D] bg-[#FFF9EC] p-4 sm:p-5">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#3155E8]">
            Written &amp; Tested By
          </p>
          <p className="mt-1 font-[var(--font-display)] text-base font-extrabold text-[#17172D]">
            {SITE_CONFIG.author.name}{" "}
            <span className="font-sans text-xs font-semibold text-[#17172D]/70">
              — {SITE_CONFIG.author.role}
            </span>
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-[#17172D]/85 sm:text-sm">
            {SITE_CONFIG.author.bio}{" "}
            <Link href="/about" className="font-bold text-[#3155E8] underline">
              About SoundStickers Studio
            </Link>{" "}
            •{" "}
            <Link href="/contact" className="font-bold text-[#3155E8] underline">
              Report an issue
            </Link>
          </p>
        </aside>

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
