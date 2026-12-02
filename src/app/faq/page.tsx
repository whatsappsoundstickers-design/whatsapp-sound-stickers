import type { Metadata } from "next";
import Link from "next/link";
import { EditorialPage } from "@/components/seo/EditorialPage";
import { FAQ_ITEMS, type FaqCategory } from "@/lib/seo/content-data";

export const metadata: Metadata = {
  title: "FAQ — WhatsApp Sound Stickers",
  description:
    "Frequently asked questions covering browser sticker creation, 5s vs 10s audio timing, 950 KB adaptive WebP compression, iPhone/Android sharing, privacy, and synthesized audio.",
  alternates: { canonical: "/faq" },
};

const CATEGORY_ORDER: FaqCategory[] = [
  "Studio Basics",
  "Audio & Effects",
  "Formats & Size",
  "Compatibility & Privacy",
];

export default function FaqPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <EditorialPage
        badge="FAQ"
        title="Frequently Asked Questions"
        subtitle="Detailed answers on browser encoding, export formats, sound synthesis, privacy, and mobile compatibility."
      >
        <p>
          Everything you need to know about creating, trimming, previewing, and
          exporting sound stickers locally inside your web browser. Still stuck?
          Check our{" "}
          <Link href="/blog" className="font-bold text-[#3155E8] underline">
            Step-by-Step Guides
          </Link>{" "}
          or reach us via{" "}
          <Link href="/contact" className="font-bold text-[#3155E8] underline">
            Contact Us
          </Link>
          .
        </p>

        {CATEGORY_ORDER.map((category) => {
          const items = FAQ_ITEMS.filter((q) => q.category === category);
          if (items.length === 0) return null;
          return (
            <section key={category} className="space-y-3 pt-2">
              <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#3155E8]">
                {category}
              </h2>
              <div className="space-y-3">
                {items.map((item) => (
                  <article
                    key={item.question}
                    className="rounded-2xl border-2 border-[#17172D] bg-[#FFF9EC] p-4 sm:p-5"
                  >
                    <h3 className="font-[var(--font-display)] text-base font-extrabold text-[#17172D] sm:text-lg">
                      {item.question}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#17172D]/85">
                      {item.answer}
                    </p>
                  </article>
                ))}
              </div>
            </section>
          );
        })}

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/#studio"
            className="neo-btn inline-flex items-center rounded-xl bg-[#FFD43B] px-5 py-2.5 text-sm text-[#17172D]"
          >
            Back to Sound Sticker Studio
          </Link>
          <Link
            href="/blog"
            className="neo-btn inline-flex items-center rounded-xl bg-white px-5 py-2.5 text-sm text-[#17172D]"
          >
            Read Technical Guides
          </Link>
        </div>
      </EditorialPage>
    </>
  );
}
