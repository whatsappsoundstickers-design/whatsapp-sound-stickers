import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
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
  if (!article) return { title: "Article Not Found" };
  return {
    title: article.title,
    description: article.description,
    alternates: { canonical: `/blog/${article.slug}` },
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

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.description,
    datePublished: article.publishedAt,
    url: `${SITE_CONFIG.url}/blog/${article.slug}`,
    author: {
      "@type": "Organization",
      name: SITE_CONFIG.shortName,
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
          All Guides
        </Link>
      </div>
      <EditorialPage
        badge={`${article.category} • ${article.readTime}`}
        title={article.title}
        subtitle={`Published ${article.publishedAt}`}
      >
        <p className="font-medium text-[#17172D]">{article.description}</p>
        {article.sections.map((sec) => (
          <section key={sec.heading} className="space-y-2.5 pt-2">
            <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
              {sec.heading}
            </h2>
            {sec.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </section>
        ))}
      </EditorialPage>
    </>
  );
}
