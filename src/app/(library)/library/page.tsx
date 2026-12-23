import { LandingPage } from "@/features/landing/LandingPage";
import { SITE_DESCRIPTION, SITE_NAME, SITE_ORIGIN, siteUrl } from "@/lib/seo";

/** What the site is, for Google: the organisation, the site and the learning app. */
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "EducationalOrganization",
      "@id": `${SITE_ORIGIN}/#org`,
      name: SITE_NAME,
      url: siteUrl("/library"),
      logo: `${SITE_ORIGIN}/landing/og.jpg`,
      description: SITE_DESCRIPTION,
      areaServed: [
        { "@type": "Country", name: "United Arab Emirates" },
        { "@type": "City", name: "Dubai" },
        { "@type": "City", name: "Abu Dhabi" },
        { "@type": "City", name: "Sharjah" },
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_ORIGIN}/#site`,
      name: SITE_NAME,
      url: siteUrl("/library"),
      inLanguage: "en",
      publisher: { "@id": `${SITE_ORIGIN}/#org` },
      potentialAction: {
        "@type": "SearchAction",
        target: `${siteUrl("/library/browse")}?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "WebApplication",
      name: `${SITE_NAME} learning games`,
      url: siteUrl("/library"),
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web browser, tablet, laptop or phone",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "AED",
        description: "Introductory lessons free in every course",
      },
      audience: {
        "@type": "PeopleAudience",
        suggestedMinAge: 2,
        suggestedMaxAge: 10,
        audienceType:
          "Children with autism, ADHD, speech delay and other special educational needs, and their parents",
      },
      educationalUse: "Home practice alongside therapy",
      teaches: [
        "Early maths",
        "Reading",
        "Phonics",
        "Speech and language",
        "Fine motor skills",
        "Sensory regulation",
      ],
      publisher: { "@id": `${SITE_ORIGIN}/#org` },
    },
  ],
};

export default function LibraryLandingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <LandingPage />
    </>
  );
}
