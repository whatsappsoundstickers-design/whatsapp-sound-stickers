import type { Metadata } from "next";
import "@fontsource/bricolage-grotesque/600.css";
import "@fontsource/bricolage-grotesque/700.css";
import "@fontsource/bricolage-grotesque/800.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "./globals.css";
import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/footer/Footer";
import { ConsentBanner } from "@/components/seo/ConsentBanner";
import { I18nProvider } from "@/lib/i18n/I18nProvider";
import { SITE_CONFIG } from "@/lib/seo/site-config";

const RAW_ADSENSE_ID = (process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || "").trim();
const VALID_ADSENSE_CLIENT_ID = /^ca-pub-\d{10,20}$/.test(RAW_ADSENSE_ID)
  ? RAW_ADSENSE_ID
  : null;

const SYNC_LOCALE_ATTR_SCRIPT = `
try {
  var p = window.location.pathname.split('/')[1];
  var langs = ['es','pt','ta','si','hi','ar'];
  if (langs.indexOf(p) !== -1) {
    document.documentElement.lang = p;
    document.documentElement.dir = p === 'ar' ? 'rtl' : 'ltr';
  }
} catch (e) {}
`.trim();

const CONSENT_MODE_INIT_SCRIPT = `
window.dataLayer = window.dataLayer || [];
function gtag(){window.dataLayer.push(arguments);}
gtag('consent', 'default', {
  'ad_storage': 'denied',
  'ad_user_data': 'denied',
  'ad_personalization': 'denied',
  'analytics_storage': 'denied',
  'regions': ['AT','BE','BG','CH','CY','CZ','DE','DK','EE','ES','FI','FR','GB','GR','HR','HU','IE','IS','IT','LI','LT','LU','LV','MT','NL','NO','PL','PT','RO','SE','SI','SK'],
  'wait_for_update': 500
});
gtag('consent', 'default', {
  'ad_storage': 'denied',
  'ad_user_data': 'denied',
  'ad_personalization': 'denied',
  'analytics_storage': 'denied',
  'wait_for_update': 500
});
`.trim();

const GOOGLE_TAG_INIT_SCRIPT = `
window.dataLayer = window.dataLayer || [];
function gtag(){window.dataLayer.push(arguments);}
gtag('js', new Date());
`.trim();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: `${SITE_CONFIG.shortName} | ${SITE_CONFIG.tagline}`,
    template: `%s | ${SITE_CONFIG.shortName}`,
  },
  description: SITE_CONFIG.description,
  keywords: SITE_CONFIG.keywords,
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-icon",
  },
  ...(VALID_ADSENSE_CLIENT_ID
    ? {
        other: {
          "google-adsense-account": VALID_ADSENSE_CLIENT_ID,
        },
      }
    : {}),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: SITE_CONFIG.url,
    siteName: SITE_CONFIG.brandName,
    title: `${SITE_CONFIG.shortName} | ${SITE_CONFIG.tagline}`,
    description: SITE_CONFIG.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_CONFIG.shortName} | ${SITE_CONFIG.tagline}`,
    description: SITE_CONFIG.description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: SYNC_LOCALE_ATTR_SCRIPT }}
        />
        <script
          dangerouslySetInnerHTML={{ __html: CONSENT_MODE_INIT_SCRIPT }}
        />
        <script
          async
          src="https://www.googletagmanager.com/gtm.js?id=GTM-WC26L69Q"
        />
        <script
          dangerouslySetInnerHTML={{ __html: GOOGLE_TAG_INIT_SCRIPT }}
        />
        {VALID_ADSENSE_CLIENT_ID && (
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${VALID_ADSENSE_CLIENT_ID}`}
            crossOrigin="anonymous"
          />
        )}
      </head>
      <body className="flex min-h-screen flex-col bg-cream-dots text-[#17172D] antialiased">
        <I18nProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <ConsentBanner />
        </I18nProvider>
      </body>
    </html>
  );
}
