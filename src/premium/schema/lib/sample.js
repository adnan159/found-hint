/**
 * An invented business, filling the Schema Manager's forms behind the blur
 * when FoundHint Premium does not serve them. Never translated: it is data,
 * and nobody reads it.
 */
export const SAMPLE_SCHEMA = {
  isPublishable: true,
  graph: {
    "@graph": [
      {
        "@type": "LocalBusiness",
        name: "Sample Business",
        description: "A neighbourhood business, open since 1998.",
        url: "https://example.com/",
        telephone: "+1 555 010 0100",
        priceRange: "$$",
        address: {
          "@type": "PostalAddress",
          streetAddress: "100 Main Street",
          addressLocality: "Springfield",
          addressRegion: "IL",
          postalCode: "62701",
          addressCountry: "US",
        },
        openingHoursSpecification: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
        ].map((dayOfWeek) => ({ dayOfWeek, opens: "09:00", closes: "17:00" })),
      },
      {
        "@type": "OfferCatalog",
        name: "Sample Business",
        itemListElement: ["First service", "Second service"].map((name) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name },
        })),
      },
    ],
  },
};
