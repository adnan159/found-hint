import { __ } from "@wordpress/i18n";

/** Each switched tab, in the words of its off state. */
export const OFF_COPY = {
  organization: {
    title: () => __("Organization schema is off", "foundhint-local-seo"),
    body: () =>
      __(
        "Turn it on to describe your brand: its name, logo, contact details and profiles.",
        "foundhint-local-seo",
      ),
    action: () => __("Turn On Organization Schema", "foundhint-local-seo"),
  },
  localbusiness: {
    title: () => __("LocalBusiness schema is off", "foundhint-local-seo"),
    body: () =>
      __(
        "Turn it on to choose your main business and publish its address, opening hours and category.",
        "foundhint-local-seo",
      ),
    action: () => __("Turn On LocalBusiness Schema", "foundhint-local-seo"),
  },
  locations: {
    title: () => __("Location schema is off", "foundhint-local-seo"),
    body: () =>
      __(
        "Turn it on to publish each branch: its own address, phone, hours and page.",
        "foundhint-local-seo",
      ),
    action: () => __("Turn On Location Schema", "foundhint-local-seo"),
  },
  services: {
    title: () => __("Service schema is off", "foundhint-local-seo"),
    body: () =>
      __(
        "Turn it on to publish what you offer, who provides it, where, and at what price.",
        "foundhint-local-seo",
      ),
    action: () => __("Turn On Service Schema", "foundhint-local-seo"),
  },
  website: {
    title: () => __("Website structure is off", "foundhint-local-seo"),
    body: () =>
      __(
        "Turn it on to publish your website's name and how its pages fit together.",
        "foundhint-local-seo",
      ),
    action: () => __("Turn On Website Structure", "foundhint-local-seo"),
  },
};

/**
 * 02 off because location setup answered "No, head office only": the main
 * business is described by 01 Organization, not a LocalBusiness (design:
 * "Your main business is a head office.").
 */
export const HEAD_OFFICE = {
  title: () =>
    __("Your main business is a head office.", "foundhint-local-seo"),
  body: () =>
    __(
      "It's described in 01 Organization, and your branches link to it as their parent. Change this in location setup.",
      "foundhint-local-seo",
    ),
  action: () => __("Turn On LocalBusiness Schema", "foundhint-local-seo"),
};
