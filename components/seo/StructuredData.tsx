import {
  SITE_URL,
  SITE_NAME,
  SITE_LEGAL_NAME,
  SITE_ALTERNATE_NAME,
  SITE_DESCRIPTION_DEFAULT,
  BUSINESS_PHONE,
  BUSINESS_EMAIL,
  BUSINESS_ADDRESS,
  BUSINESS_GEO,
  BUSINESS_OPENING_HOURS,
  BUSINESS_PRICE_RANGE,
  CORE_SERVICES,
} from "@/lib/seo";

/**
 * Renders a single JSON-LD <script> containing an interlinked @graph of
 * Organization, LocalBusiness (Khon Kaen), WebSite, and Service entities.
 * This is a Server Component so the markup is present in the initial HTML
 * for search engines and AI crawlers, no client JS required.
 */
export function StructuredData() {
  const organizationId = `${SITE_URL}/#organization`;
  const localBusinessId = `${SITE_URL}/#localbusiness`;
  const websiteId = `${SITE_URL}/#website`;

  const address = { "@type": "PostalAddress", ...BUSINESS_ADDRESS };

  const graph: Record<string, unknown>[] = [
    {
      "@type": "Organization",
      "@id": organizationId,
      name: SITE_NAME,
      legalName: SITE_LEGAL_NAME,
      alternateName: SITE_ALTERNATE_NAME,
      url: SITE_URL,
      logo: { "@type": "ImageObject", url: `${SITE_URL}/icon.png` },
      image: `${SITE_URL}/opengraph-image`,
      description: SITE_DESCRIPTION_DEFAULT,
      address,
      contactPoint: [
        {
          "@type": "ContactPoint",
          telephone: BUSINESS_PHONE,
          email: BUSINESS_EMAIL,
          contactType: "customer service",
          areaServed: "TH",
          availableLanguage: ["th", "en"],
        },
      ],
    },
    {
      "@type": "LocalBusiness",
      "@id": localBusinessId,
      name: SITE_LEGAL_NAME,
      alternateName: SITE_NAME,
      parentOrganization: { "@id": organizationId },
      image: `${SITE_URL}/opengraph-image`,
      url: SITE_URL,
      telephone: BUSINESS_PHONE,
      email: BUSINESS_EMAIL,
      priceRange: BUSINESS_PRICE_RANGE,
      description:
        "บริการรับทำเว็บไซต์ เว็บไซต์สำเร็จรูป และระบบซอฟต์แวร์เฉพาะทางในขอนแก่น",
      address,
      geo: { "@type": "GeoCoordinates", ...BUSINESS_GEO },
      areaServed: [
        { "@type": "City", name: "Khon Kaen" },
        { "@type": "AdministrativeArea", name: "ขอนแก่น" },
      ],
      openingHoursSpecification: BUSINESS_OPENING_HOURS.map((hours) => ({
        "@type": "OpeningHoursSpecification",
        ...hours,
      })),
    },
    {
      "@type": "WebSite",
      "@id": websiteId,
      url: SITE_URL,
      name: SITE_NAME,
      inLanguage: "th-TH",
      publisher: { "@id": organizationId },
    },
    ...CORE_SERVICES.map((service) => ({
      "@type": "Service",
      "@id": `${SITE_URL}/#service-${service.slug}`,
      serviceType: service.name,
      name: service.name,
      description: service.description,
      provider: { "@id": organizationId },
      areaServed: { "@type": "Country", name: "Thailand" },
    })),
  ];

  const jsonLd = { "@context": "https://schema.org", "@graph": graph };

  return (
    <script
      type="application/ld+json"
      // Structured data must be inlined as raw JSON for crawlers to parse it.
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
