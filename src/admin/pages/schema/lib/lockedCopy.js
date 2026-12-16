import { __ } from "@wordpress/i18n";

/** What each Schema Manager tab does, for someone without Premium. */
export const LOCKED_COPY = {
  organization: () =>
    __(
      "Describe your brand: its name, logo, contact details and profiles.",
      "foundhint-local-seo",
    ),
  localbusiness: () =>
    __(
      "Edit every field of your main business, and choose the pages it prints on.",
      "foundhint-local-seo",
    ),
  locations: () =>
    __(
      "Describe each branch: its own address, phone, hours and page, linked to your main business.",
      "foundhint-local-seo",
    ),
  services: () =>
    __(
      "Describe what you offer, who provides it, where, and at what price — each on its own page.",
      "foundhint-local-seo",
    ),
  website: () =>
    __(
      "Tie your pages together: your website's name, each page, About and Contact, and breadcrumbs.",
      "foundhint-local-seo",
    ),
  settings: () =>
    __(
      "Switch all schema on or off, and see what prints on which page.",
      "foundhint-local-seo",
    ),
};
