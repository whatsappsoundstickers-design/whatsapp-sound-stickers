import type { Metadata } from "next";
import { EditorialPage } from "@/components/seo/EditorialPage";
import { SITE_CONFIG } from "@/lib/seo/site-config";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with the WhatsApp Sound Stickers team for support, feedback, or content removal requests.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <EditorialPage
      badge="Contact"
      title="Contact Us"
      subtitle="Questions, bug reports, or community moderation inquiries."
    >
      <p>
        Have feedback on browser codec support, want to report an issue with a
        community sticker, or need copyright removal? Reach us directly by email:
      </p>
      <div className="rounded-2xl border-2 border-[#17172D] bg-[#FFF9EC] p-4">
        <p className="text-xs font-extrabold uppercase text-[#17172D]/70">
          Support & Moderation Email
        </p>
        <a
          href={`mailto:${SITE_CONFIG.email}`}
          className="mt-1 inline-block font-[var(--font-display)] text-lg font-extrabold text-[#3155E8] underline"
        >
          {SITE_CONFIG.email}
        </a>
      </div>
      <p>
        For support or takedown inquiries, please include the details of your
        request so we can assist promptly.
      </p>
    </EditorialPage>
  );
}
