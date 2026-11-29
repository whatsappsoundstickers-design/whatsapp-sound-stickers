import type { Metadata } from "next";
import { EditorialPage } from "@/components/seo/EditorialPage";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description:
    "Details on essential local storage and Google Consent Mode v2 cookie choices.",
  alternates: { canonical: "/cookie-policy" },
};

export default function CookiePolicyPage() {
  return (
    <EditorialPage
      badge="Cookies"
      title="Cookie Policy"
      subtitle="How cookies and Consent Mode v2 work on whatsappsoundstickers.com."
    >
      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        Essential Storage
      </h2>
      <p>
        We store your consent preference in browser <code>localStorage</code>{" "}
        (key <code>wss_consent_v2</code>). Your sticker media is never stored in
        cookies or server databases.
      </p>
      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        Analytics & Advertising Cookies (Consent Mode v2)
      </h2>
      <p>
        By default, <code>ad_storage</code>, <code>ad_user_data</code>,{" "}
        <code>ad_personalization</code>, and <code>analytics_storage</code> are
        set to <code>denied</code>. You may accept or decline optional cookies
        at any time using the Cookie Settings link in the footer.
      </p>
    </EditorialPage>
  );
}
