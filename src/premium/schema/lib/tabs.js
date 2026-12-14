import { __ } from "@wordpress/i18n";

/**
 * The schema tabs: key, title, and what the tab describes — shown in its
 * button in the tab bar, so the tab's own panel needs no intro.
 *
 * Organization (the brand) and LocalBusiness (the place) are separate tabs.
 */
export const TABS = [
  [
    "organization",
    () => __("Organization", "found-hint-premium"),
    () =>
      __(
        "Who owns or runs the business, however many locations it has.",
        "found-hint-premium",
      ),
  ],
  [
    "localbusiness",
    () => __("LocalBusiness", "found-hint-premium"),
    () =>
      __(
        "A business at a physical location, with its address, hours and category.",
        "found-hint-premium",
      ),
  ],
  [
    "locations",
    () => __("Locations", "found-hint-premium"),
    () =>
      __(
        "Each branch: its own address, phone, hours and page, linked to your business.",
        "found-hint-premium",
      ),
  ],
  [
    "services",
    () => __("Services", "found-hint-premium"),
    () =>
      __(
        "Each service you offer, linked to the business or branch that provides it.",
        "found-hint-premium",
      ),
  ],
  [
    "website",
    () => __("Website structure", "found-hint-premium"),
    () =>
      __(
        "Tells Google what your site is, what each page is for and how pages connect.",
        "found-hint-premium",
      ),
  ],
  [
    "settings",
    () => __("Settings", "found-hint-premium"),
    () =>
      __(
        "Where your schema prints, and how it works with your SEO plugin.",
        "found-hint-premium",
      ),
  ],
];

/**
 * Tabs with an on/off switch: on prints its schema; off keeps every detail
 * and prints nothing. Settings has none.
 */
export const SWITCHED = [
  "organization",
  "localbusiness",
  "locations",
  "services",
  "website",
];
