import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_Thai } from "next/font/google";
import { StoreHydration } from "@/components/StoreHydration";
import {
  SITE_URL,
  SITE_NAME,
  SITE_TITLE_DEFAULT,
  SITE_TITLE_TEMPLATE,
  SITE_DESCRIPTION_DEFAULT,
  SITE_KEYWORDS,
  buildSocialMetadata,
} from "@/lib/seo";
import { I18nProvider } from "@/lib/i18n/useI18n";
import { detectLocale } from "@/lib/i18n/detect";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const notoSansThai = Noto_Sans_Thai({
  subsets: ["thai", "latin"],
  variable: "--font-noto-thai",
  display: "swap",
  weight: ["300", "400", "500", "600", "700", "800"],
});

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

const social = buildSocialMetadata({
  title: SITE_TITLE_DEFAULT,
  description: SITE_DESCRIPTION_DEFAULT,
  url: SITE_URL,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE_DEFAULT, template: SITE_TITLE_TEMPLATE },
  description: SITE_DESCRIPTION_DEFAULT,
  keywords: SITE_KEYWORDS,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  alternates: { canonical: SITE_URL },
  openGraph: social.openGraph,
  twitter: social.twitter,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0A0E1A",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = detectLocale();

  return (
    <html lang={locale} className={`${inter.variable} ${notoSansThai.variable}`}>
      <head>
        {/* Speed up image loads from Supabase Storage (portfolio/service/logo assets). */}
        {supabaseUrl && (
          <>
            <link rel="preconnect" href={supabaseUrl} crossOrigin="anonymous" />
            <link rel="dns-prefetch" href={supabaseUrl} />
          </>
        )}

        {/* Google tag (gtag.js) */}
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-55D2DK8B7R"></script>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-55D2DK8B7R');
            `,
          }}
        />
      </head>
      <body className="font-sans">
        <I18nProvider initialLocale={locale}>
          <StoreHydration />
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
