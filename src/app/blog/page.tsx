import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BLOG_ARTICLES } from "@/lib/seo/content-data";

export const metadata: Metadata = {
  title: "Blog & Guides — WhatsApp Sound Stickers",
  description:
    "Tutorials and engineering breakdowns on creating WhatsApp sound stickers, adaptive WebP compression, and browser-to-WhatsApp handoff.",
  alternates: { canonical: "/blog" },
};

export default function BlogIndexPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <span className="inline-block rounded-full border-2 border-[#17172D] bg-[#F45C9A] px-3 py-1 text-xs font-extrabold uppercase text-white">
          Guides & Research
        </span>
        <h1 className="mt-3 font-[var(--font-display)] text-3xl font-extrabold text-[#17172D] sm:text-4xl">
          WhatsApp Sound Stickers Blog
        </h1>
        <p className="mt-2 max-w-2xl text-sm font-medium text-[#17172D]/80">
          Practical guides, optimization notes, and honest technical research on
          browser-based sticker creation.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {BLOG_ARTICLES.map((post) => (
          <article
            key={post.slug}
            className="neo-card flex flex-col justify-between bg-white p-5"
          >
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-[#3155E8]">
                <span>{post.category}</span>
                <span>{post.readTime}</span>
              </div>
              <h2 className="mt-2.5 font-[var(--font-display)] text-lg font-extrabold leading-snug text-[#17172D]">
                {post.title}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#17172D]/80">
                {post.description}
              </p>
            </div>
            <Link
              href={`/blog/${post.slug}`}
              className="neo-btn mt-5 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FFD43B] px-4 py-2 text-xs text-[#17172D]"
            >
              Read Article
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
