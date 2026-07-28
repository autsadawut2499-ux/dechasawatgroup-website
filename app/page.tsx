import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingContactButton } from "@/components/layout/FloatingContactButton";
import { HashScroll } from "@/components/layout/HashScroll";
import { Hero } from "@/components/home/Hero";
import { Services } from "@/components/home/Services";
import { Pricing } from "@/components/home/Pricing";
import { Portfolio } from "@/components/home/Portfolio";
import { Contact } from "@/components/home/Contact";
import { StructuredData } from "@/components/seo/StructuredData";
import { SITE_URL, SITE_TITLE_DEFAULT, SITE_DESCRIPTION_DEFAULT, SITE_OG_TITLE, SITE_OG_DESCRIPTION, buildSocialMetadata } from "@/lib/seo";

const social = buildSocialMetadata({
  title: SITE_OG_TITLE,
  description: SITE_OG_DESCRIPTION,
  url: SITE_URL,
});

export const metadata: Metadata = {
  title: SITE_TITLE_DEFAULT,
  description: SITE_DESCRIPTION_DEFAULT,
  alternates: { canonical: SITE_URL },
  openGraph: social.openGraph,
  twitter: social.twitter,
};

export default function HomePage() {
  return (
    <>
      <StructuredData />
      <HashScroll />
      <Navbar />
      <main>
        <Hero />
        <Services />
        <Pricing />
        <Portfolio />
        <Contact />
      </main>
      <Footer />
      <FloatingContactButton />
    </>
  );
}
