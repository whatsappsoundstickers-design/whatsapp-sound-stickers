import type { MetadataRoute } from "next";
import { BLOG_ARTICLES } from "@/lib/seo/content-data";
import { SITE_CONFIG } from "@/lib/seo/site-config";
import { NON_DEFAULT_LOCALES } from "@/lib/i18n/locales";

const STATIC_LAST_MODIFIED = new Date(SITE_CONFIG.lastUpdatedIso);

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    ...NON_DEFAULT_LOCALES.map((l) => `/${l}`),
    "/blog",
    "/faq",
    "/about",
    "/contact",
    "/privacy-policy",
    "/terms",
    "/disclaimer",
    "/cookie-policy",
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${SITE_CONFIG.url}${route}`,
    lastModified: STATIC_LAST_MODIFIED,
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : route === "/blog" || route === "/faq" ? 0.8 : 0.7,
  }));

  for (const post of BLOG_ARTICLES) {
    entries.push({
      url: `${SITE_CONFIG.url}/blog/${post.slug}`,
      lastModified: new Date(post.updatedAt || post.publishedAt),
      changeFrequency: "monthly",
      priority: 0.75,
    });
  }

  return entries;
}
