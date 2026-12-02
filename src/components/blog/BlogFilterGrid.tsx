"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { BlogArticle } from "@/lib/seo/content-data";

export function BlogFilterGrid({ articles }: { articles: BlogArticle[] }) {
  const categories = [
    "All",
    ...Array.from(new Set(articles.map((a) => a.category))),
  ];
  const [selected, setSelected] = useState("All");

  const visible =
    selected === "All"
      ? articles
      : articles.filter((a) => a.category === selected);

  return (
    <div className="space-y-6">
      <div
        role="group"
        aria-label="Filter guides by topic"
        className="flex flex-wrap gap-2"
      >
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelected(cat)}
            className={`rounded-full border-2 border-[#17172D] px-3.5 py-1.5 text-xs font-extrabold transition-colors sm:text-sm ${
              selected === cat
                ? "bg-[#17172D] text-white"
                : "bg-white text-[#17172D] hover:bg-[#FFD43B]/45"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((post) => (
          <article
            key={post.slug}
            className="neo-card flex flex-col justify-between bg-white p-5"
          >
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-[#3155E8]">
                <span className="rounded-full border border-[#17172D]/20 bg-[#FFF9EC] px-2.5 py-0.5">
                  {post.category}
                </span>
                <span>{post.readTime}</span>
              </div>
              <h2 className="mt-3 font-[var(--font-display)] text-lg font-extrabold leading-snug text-[#17172D]">
                <Link
                  href={`/blog/${post.slug}`}
                  className="hover:text-[#3155E8]"
                >
                  {post.title}
                </Link>
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#17172D]/80 sm:text-sm">
                {post.description}
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between gap-2 pt-2">
              <span className="text-[11px] font-semibold text-[#17172D]/60">
                Updated {post.updatedAt}
              </span>
              <Link
                href={`/blog/${post.slug}`}
                className="neo-btn inline-flex items-center gap-1.5 rounded-xl bg-[#FFD43B] px-3.5 py-2 text-xs text-[#17172D]"
              >
                Read Guide
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
