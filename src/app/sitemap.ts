import type { MetadataRoute } from "next";
import { BLOG_ARTICLES } from "@/lib/seo/content-data";
import { SITE_CONFIG } from "@/lib/seo/site-config";
import { NON_DEFAULT_LOCALES } from "@/lib/i18n/locales";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    ...NON_DEFAULT_LOCALES.map((l) => `/${l}`),
    "/native-handoff-test",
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
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.7,
  }));

  for (const post of BLOG_ARTICLES) {
    entries.push({
      url: `${SITE_CONFIG.url}/blog/${post.slug}`,
      lastModified: new Date(post.publishedAt),
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  return entries;
}
