import { __ } from "@wordpress/i18n";

/** Field labels, in the design's words. */
export function fieldLabel(key, scope = "business") {
  if (scope === "location") {
    const branch = {
      name: __("Branch name", "found-hint-premium"),
      branch_code: __("Branch code", "found-hint-premium"),
      telephone: __("Phone number", "found-hint-premium"),
      email: __("Branch email", "found-hint-premium"),
      url: __("Branch page URL", "found-hint-premium"),
    }[key];

    if (branch) {
      return branch;
    }
  }

  return (
    {
      name: __("Business name", "found-hint-premium"),
      url: __("Business website", "found-hint-premium"),
      telephone: __("Phone number", "found-hint-premium"),
      logo: __("Business logo", "found-hint-premium"),
      images: __("Business images", "found-hint-premium"),
      price_range: __("Price range", "found-hint-premium"),
      description: __("Description", "found-hint-premium"),
      street_address: __("Street address", "found-hint-premium"),
      locality: __("City", "found-hint-premium"),
      region: __("State or region", "found-hint-premium"),
      postal_code: __("Postal code", "found-hint-premium"),
      country: __("Country", "found-hint-premium"),
      latitude: __("Latitude", "found-hint-premium"),
      longitude: __("Longitude", "found-hint-premium"),
      map_url: __("Map URL", "found-hint-premium"),
      hours: __("Opening hours", "found-hint-premium"),
      areas_served: __("Areas served", "found-hint-premium"),
      social: __("Social profiles", "found-hint-premium"),
      legal_name: __("Legal name", "found-hint-premium"),
      alternate_name: __("Alternate name", "found-hint-premium"),
      email: __("Email", "found-hint-premium"),
      founding_date: __("Founding date", "found-hint-premium"),
      founder: __("Founder", "found-hint-premium"),
      knows_about: __("Topics you are known for", "found-hint-premium"),
      contact_type: __("Contact type", "found-hint-premium"),
      contact_telephone: __("Contact phone", "found-hint-premium"),
      contact_email: __("Contact email", "found-hint-premium"),
      contact_languages: __("Languages spoken", "found-hint-premium"),
    }[key] ?? key
  );
}

export function badgeLabel(badge, visitMode) {
  if (badge === "storefront") {
    return visitMode === "service_area"
      ? __("Optional", "found-hint-premium")
      : __("Required by Google for a storefront", "found-hint-premium");
  }

  return {
    required: __("Required by Google", "found-hint-premium"),
    recommended: __("Recommended", "found-hint-premium"),
    optional: __("Optional", "found-hint-premium"),
  }[badge];
}

export function placementLabel(placement) {
  return {
    every_page: __("every page", "found-hint-premium"),
    home_only: __("home page only", "found-hint-premium"),
    chosen: __("pages you choose", "found-hint-premium"),
  }[placement];
}

/**
 * "2 hours ago" from a UTC 'Y-m-d H:i:s'.
 *
 * @param {string} utc Stored time.
 * @return {string}
 */
export function relative(utc) {
  if (!utc) {
    return "";
  }

  const then = Date.parse(`${utc.replace(" ", "T")}Z`);
  const minutes = Math.max(0, Math.round((Date.now() - then) / 60000));

  if (Number.isNaN(then)) {
    return "";
  }

  const format = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });

  if (minutes < 60) {
    return format.format(-minutes, "minute");
  }

  if (minutes < 60 * 24) {
    return format.format(-Math.round(minutes / 60), "hour");
  }

  return format.format(-Math.round(minutes / 1440), "day");
}

/** Whether Google could fetch this site (Rich Results Test needs it to). */
export function isPublicSite() {
  const host = window.location.hostname;

  return !(
    host === "localhost" ||
    /\.(test|local|localhost|internal)$/.test(host) ||
    /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host) ||
    !host.includes(".")
  );
}

/** Count leaf properties, not counting @context (matches the server). */
export function countProperties(value) {
  if (value === null || typeof value !== "object") {
    return 1;
  }

  return Object.entries(value).reduce(
    (sum, [key, item]) =>
      key === "@context" ? sum : sum + countProperties(item),
    0,
  );
}

/**
 * The Business fields as the screen lays them out — the same list Pro's
 * BusinessFields::definitions() serves. Used only to draw the locked view
 * when Pro is not active.
 */
export const BUSINESS_FIELDS = [
  ["name", "info", "name", "gbp.title", "required", "text"],
  ["url", "info", "url", "gbp.websiteUri", "recommended", "url"],
  [
    "telephone",
    "info",
    "telephone",
    "gbp.phoneNumbers.primaryPhone",
    "recommended",
    "tel",
  ],
  ["logo", "info", "logo", "", "recommended", "url"],
  ["images", "info", "image", "gbp.media[]", "optional", "images"],
  ["price_range", "info", "priceRange", "", "optional", "price"],
  [
    "description",
    "info",
    "description",
    "gbp.profile.description",
    "optional",
    "textarea",
  ],
  [
    "street_address",
    "address",
    "address.streetAddress",
    "gbp.storefrontAddress.addressLines",
    "storefront",
    "text",
  ],
  [
    "locality",
    "address",
    "address.addressLocality",
    "gbp.storefrontAddress.locality",
    "storefront",
    "text",
  ],
  [
    "region",
    "address",
    "address.addressRegion",
    "gbp.storefrontAddress.administrativeArea",
    "storefront",
    "text",
  ],
  [
    "postal_code",
    "address",
    "address.postalCode",
    "gbp.storefrontAddress.postalCode",
    "storefront",
    "text",
  ],
  [
    "country",
    "address",
    "address.addressCountry",
    "gbp.storefrontAddress.regionCode",
    "storefront",
    "text",
  ],
  [
    "latitude",
    "address",
    "geo.latitude",
    "gbp.latlng.latitude",
    "optional",
    "number",
  ],
  [
    "longitude",
    "address",
    "geo.longitude",
    "gbp.latlng.longitude",
    "optional",
    "number",
  ],
  ["map_url", "address", "hasMap", "gbp.metadata.mapsUri", "optional", "url"],
  [
    "hours",
    "reach",
    "openingHoursSpecification",
    "gbp.regularHours",
    "recommended",
    "hours",
  ],
  [
    "areas_served",
    "reach",
    "areaServed",
    "gbp.serviceArea.places",
    "optional",
    "text",
  ],
  ["social", "reach", "sameAs", "", "optional", "lines"],
].map(([key, group, property, gbp, badge, inputKind]) => ({
  key,
  group,
  property,
  gbp,
  badge,
  input: inputKind,
}));

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

/**
 * OpeningHoursSpecification nodes as the hours payload the grid draws.
 */
export function hoursFromSpecs(specs) {
  const byDay = Object.fromEntries(DAYS.map((day) => [day, []]));

  (Array.isArray(specs) ? specs : [])
    .filter((spec) => !spec.validFrom)
    .forEach((spec) => {
      const days = []
        .concat(spec.dayOfWeek ?? [])
        .map((day) => String(day).replace("https://schema.org/", ""));

      days.forEach((day) => {
        if (!byDay[day]) {
          return;
        }

        byDay[day].push({
          open_time: spec.opens,
          close_time: spec.closes,
          is_closed: spec.opens === "00:00" && spec.closes === "00:00",
          is_24h: spec.opens === "00:00" && spec.closes === "23:59",
        });
      });
    });

  return {
    days: DAYS.map((day) => ({
      day_name: day,
      configured: byDay[day].length > 0,
      periods: byDay[day],
    })),
  };
}

/**
 * A schema document drawn as the Business tab's state, for the locked view
 * (`SAMPLE_SCHEMA`).
 */
export function lockedBusinessState(schema) {
  const node = schema?.graph?.["@graph"]?.[0] ?? {};
  const address = node.address ?? {};
  const values = {
    name: node.name ?? "",
    url: node.url ?? "",
    telephone: node.telephone ?? "",
    logo: node.logo ?? "",
    images: [].concat(node.image ?? []).filter((url) => url !== node.logo),
    price_range: node.priceRange ?? "",
    description: node.description ?? "",
    street_address: address.streetAddress ?? "",
    locality: address.addressLocality ?? "",
    region: address.addressRegion ?? "",
    postal_code: address.postalCode ?? "",
    country: address.addressCountry ?? "",
    latitude: node.geo?.latitude ?? "",
    longitude: node.geo?.longitude ?? "",
    map_url: node.hasMap ?? "",
    hours: hoursFromSpecs(node.openingHoursSpecification),
    areas_served: []
      .concat(node.areaServed ?? [])
      .map((place) => place?.name ?? place)
      .join(", "),
    social: [].concat(node.sameAs ?? []).join("\n"),
  };

  return {
    schema_kind: "localbusiness",
    type: node["@type"] ?? "LocalBusiness",
    type_label: node["@type"] ?? "LocalBusiness",
    matched_from: "",
    extras: {},
    extra_fields: [],
    fields: BUSINESS_FIELDS.map((field) => ({
      ...field,
      value: values[field.key],
      google_value: null,
      source: "manual",
      disagrees: false,
    })),
    eligible: { ok: Boolean(schema?.isPublishable), missing: [] },
    missing: [],
    status: schema?.isPublishable ? "active" : "draft",
    placement: "every_page",
    post_ids: [],
    photos: [],
    google: false,
    preview: node["@type"]
      ? { "@context": "https://schema.org", ...node }
      : null,
  };
}

/** The Location fields as the screen lays them out (Premium's LocationFields). */
export const LOCATION_FIELDS = [
  ["name", "branch", "name", "gbp.title", "required", "text"],
  ["branch_code", "branch", "branchCode", "gbp.storeCode", "optional", "text"],
  [
    "street_address",
    "address",
    "address.streetAddress",
    "gbp.storefrontAddress.addressLines",
    "storefront",
    "text",
  ],
  [
    "locality",
    "address",
    "address.addressLocality",
    "gbp.storefrontAddress.locality",
    "storefront",
    "text",
  ],
  [
    "region",
    "address",
    "address.addressRegion",
    "gbp.storefrontAddress.administrativeArea",
    "optional",
    "text",
  ],
  [
    "postal_code",
    "address",
    "address.postalCode",
    "gbp.storefrontAddress.postalCode",
    "optional",
    "text",
  ],
  [
    "country",
    "address",
    "address.addressCountry",
    "gbp.storefrontAddress.regionCode",
    "storefront",
    "text",
  ],
  [
    "latitude",
    "address",
    "geo.latitude",
    "gbp.latlng.latitude",
    "optional",
    "number",
  ],
  [
    "longitude",
    "address",
    "geo.longitude",
    "gbp.latlng.longitude",
    "optional",
    "number",
  ],
  ["map_url", "address", "hasMap", "gbp.metadata.mapsUri", "optional", "url"],
  [
    "telephone",
    "contact",
    "telephone",
    "gbp.phoneNumbers.primaryPhone",
    "recommended",
    "tel",
  ],
  ["email", "contact", "email", "", "optional", "email"],
  ["url", "contact", "url", "gbp.websiteUri", "recommended", "url"],
  [
    "hours",
    "hours",
    "openingHoursSpecification",
    "gbp.regularHours",
    "recommended",
    "hours",
  ],
].map(([key, group, property, gbp, badge, inputKind]) => ({
  key,
  group,
  property,
  gbp,
  badge,
  input: inputKind,
}));

/**
 * A schema document drawn as the Location tab's locked state.
 */
export function lockedLocationState(schema) {
  const node = schema?.graph?.["@graph"]?.[0] ?? {};
  const address = node.address ?? {};
  const values = {
    name: node.name ?? "",
    branch_code: "",
    street_address: address.streetAddress ?? "",
    locality: address.addressLocality ?? "",
    region: address.addressRegion ?? "",
    postal_code: address.postalCode ?? "",
    country: address.addressCountry ?? "",
    latitude: node.geo?.latitude ?? "",
    longitude: node.geo?.longitude ?? "",
    map_url: node.hasMap ?? "",
    telephone: node.telephone ?? "",
    email: node.email ?? "",
    url: node.url ?? "",
    hours: hoursFromSpecs(node.openingHoursSpecification),
  };

  return {
    fields: LOCATION_FIELDS.map((field) => ({
      ...field,
      value: values[field.key],
      google_value: null,
      source: "manual",
      disagrees: false,
    })),
    parent: node.parentOrganization ? "business" : "none",
    parent_name: "",
    sisters: [],
    missing: [],
    status: schema?.isPublishable ? "active" : "draft",
    placement: "every_page",
    post_ids: [],
    warnings: [],
    preview: node["@type"]
      ? { "@context": "https://schema.org", ...node }
      : null,
  };
}

/**
 * The Service tab without Premium: the services in a schema document's
 * OfferCatalog, shown read-only.
 *
 * @param {Object} schema `SAMPLE_SCHEMA`.
 * @return {Object[]} Each `{ id, name, status, from_google, meta, warnings, node }`.
 */
export function lockedServices(schema) {
  const graph = schema?.graph?.["@graph"] ?? [];
  const catalog = graph.find((node) => node["@type"] === "OfferCatalog");
  const offers = catalog?.itemListElement ?? [];

  return offers.map((offer, index) => {
    const service = offer.itemOffered ?? {};

    return {
      id: index + 1,
      name: service.name ?? "",
      status: "active",
      from_google: false,
      meta: {
        category: "",
        provider: catalog?.name ?? "",
        areas: 0,
        page: service.url ?? "",
      },
      warnings: [],
      node: {
        "@context": "https://schema.org",
        ...service,
        ...(offer.price
          ? {
              offers: {
                "@type": "Offer",
                price: offer.price,
                priceCurrency: offer.priceCurrency,
              },
            }
          : {}),
      },
    };
  });
}
