import type { Metadata } from "next";
import { EditorialPage } from "@/components/seo/EditorialPage";

export const metadata: Metadata = {
  title: "Disclaimer",
  description:
    "Independence disclaimer and technical transparency regarding WhatsApp compatibility and advertising.",
  alternates: { canonical: "/disclaimer" },
};

export default function DisclaimerPage() {
  return (
    <EditorialPage
      badge="Disclaimer"
      title="Disclaimer"
      subtitle="Independent web tool & honest compatibility notice."
    >
      <p>
        <strong>whatsappsoundstickers.com</strong> is an independent browser
        tool. We are not affiliated with, sponsored by, endorsed by, or
        associated with WhatsApp LLC or Meta Platforms, Inc. &ldquo;WhatsApp&rdquo;
        is a trademark of its respective owner.
      </p>
      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        Technical Compatibility Notice
      </h2>
      <p>
        Browser sandboxes on Android and iOS restrict direct native sticker pack
        import APIs (ContentProvider and custom UIPasteboard UTIs). Sharing files
        from any website via the OS share sheet transfers standalone media files
        and does not guarantee automatic native sound-sticker recognition inside
        WhatsApp.
      </p>
      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        Advertising Disclosure
      </h2>
      <p>
        This website may display clearly labeled third-party advertisements
        (such as Google AdSense) to support free browser-based operation.
      </p>
    </EditorialPage>
  );
}
