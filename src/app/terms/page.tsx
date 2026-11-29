import type { Metadata } from "next";
import { EditorialPage } from "@/components/seo/EditorialPage";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms of service for using WhatsApp Sound Stickers in your browser.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <EditorialPage
      badge="Terms"
      title="Terms of Service"
      subtitle="Last updated: November 29, 2026"
    >
      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        1. Acceptable Use
      </h2>
      <p>
        You are responsible for the images, videos, and audio clips you process
        or share using this website. Do not submit illegal, defamatory,
        harassing, spam, or sexually explicit content to the optional WhatsApp
        Channel publisher.
      </p>
      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        2. Intellectual Property
      </h2>
      <p>
        You retain full ownership of media you create locally. By opting in to
        post a sticker to the public WhatsApp Channel, you confirm you hold
        the rights to share that visual and audio.
      </p>
      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        3. Service Availability
      </h2>
      <p>
        This tool is provided &ldquo;as is&rdquo; without warranties regarding
        third-party platform changes, including updates to WhatsApp or mobile OS
        sharing policies.
      </p>
    </EditorialPage>
  );
}
