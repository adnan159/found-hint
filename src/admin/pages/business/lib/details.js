import { __ } from "@wordpress/i18n";

const SOCIAL = "social_profiles.";

/** Brand names, so not translated. */
export const NETWORKS = [
  ["facebook", "Facebook"],
  ["instagram", "Instagram"],
  ["x", "X"],
  ["linkedin", "LinkedIn"],
  ["youtube", "YouTube"],
  ["tiktok", "TikTok"],
  ["pinterest", "Pinterest"],
  ["yelp", "Yelp"],
].map(([network, title]) => ({ network, title, key: SOCIAL + network }));

const KEYS = [
  "name",
  "legal_name",
  "business_type",
  "primary_category",
  "description",
  "phone",
  "email",
  "website",
  "logo_url",
  "price_range",
  "founding_date",
];

/** The stored business as flat form values. */
export function toForm(business) {
  const form = {};

  KEYS.forEach((key) => {
    form[key] = business?.[key] ?? "";
  });
  NETWORKS.forEach(({ key, network }) => {
    form[key] = business?.social_profiles?.[network] ?? "";
  });

  return form;
}

/** Form values as `PUT /business` takes them. */
export function toPayload(values, business) {
  const payload = { social_profiles: { ...business?.social_profiles } };

  KEYS.forEach((key) => {
    payload[key] = values[key];
  });
  NETWORKS.forEach(({ key, network }) => {
    payload.social_profiles[network] = values[key];
  });

  return payload;
}

/** The text fields that need nothing but a label, by card. */
export const contactFields = () => [
  { key: "phone", title: __("Phone", "foundhint-local-seo"), type: "tel" },
  { key: "email", title: __("Email", "foundhint-local-seo"), type: "email" },
  {
    key: "website",
    title: __("Website", "foundhint-local-seo"),
    type: "url",
    placeholder: "https://",
  },
];

export const presentationFields = () => [
  {
    key: "logo_url",
    title: __("Logo URL", "foundhint-local-seo"),
    type: "url",
    placeholder: "https://",
  },
  {
    key: "price_range",
    title: __("Price range", "foundhint-local-seo"),
    placeholder: "$$",
  },
  {
    key: "founding_date",
    title: __("Founded", "foundhint-local-seo"),
    type: "date",
  },
];
