// Business structured data (JSON-LD) for Google: who Promad is, where it is
// and who runs it. Rendered once from the root layout. Check changes with
// Google's Rich Results Test after deploying.

const SITE_URL = "https://promad.design"

const organization = {
  "@context": "https://schema.org",
  "@type": ["Organization", "ProfessionalService"],
  "@id": `${SITE_URL}/#org`,
  name: "Promad Design Studio",
  alternateName: "Promad",
  url: SITE_URL,
  logo: `${SITE_URL}/images/icons/android-chrome-512x512.png`,
  image: `${SITE_URL}/images/icons/android-chrome-512x512.png`,
  description:
    "A remote-first product studio specializing in UX design, front-end development, branding and motion design.",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Gurugram",
    addressRegion: "Haryana",
    addressCountry: "IN",
  },
  areaServed: "Worldwide",
  founder: [
    {
      "@type": "Person",
      name: "Suprabho Dhenki",
      url: `${SITE_URL}/career`,
      sameAs: ["https://linkedin.com/in/shuprobho"],
    },
    { "@type": "Person", name: "Sushmita Dhenki" },
  ],
  knowsAbout: [
    "Product design",
    "UX design",
    "Branding",
    "Motion design",
    "Front-end development",
    "Data visualization",
  ],
}

const website = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  url: SITE_URL,
  name: "Promad Design Studio",
  publisher: { "@id": `${SITE_URL}/#org` },
}

export function StructuredData() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify([organization, website]) }}
    />
  )
}
