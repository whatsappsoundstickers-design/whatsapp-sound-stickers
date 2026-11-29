import type { Metadata } from "next";
import Link from "next/link";
import { EditorialPage } from "@/components/seo/EditorialPage";
import { FAQ_ITEMS } from "@/lib/seo/content-data";

export const metadata: Metadata = {
  title: "FAQ — WhatsApp Sound Stickers",
  description:
    "Frequently asked questions about creating WhatsApp sound stickers, 5s vs 10s support, local browser privacy, and Android/iPhone compatibility.",
  alternates: { canonical: "/faq" },
};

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
        subtitle="Clear answers about WhatsApp sound stickers, export formats, privacy, and platform support."
      >
        <div className="space-y-4">
          {FAQ_ITEMS.map((item) => (
            <section
              key={item.question}
              className="rounded-2xl border-2 border-[#17172D] bg-[#FFF9EC] p-4"
            >
              <h2 className="font-[var(--font-display)] text-lg font-extrabold text-[#17172D]">
                {item.question}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#17172D]/85">
                {item.answer}
              </p>
            </section>
          ))}
        </div>

        <div className="pt-2">
          <Link
            href="/#studio"
            className="neo-btn inline-flex items-center rounded-xl bg-[#FFD43B] px-5 py-2.5 text-sm text-[#17172D]"
          >
            Back to Sound Sticker Studio
          </Link>
        </div>
      </EditorialPage>
    </>
  );
}
