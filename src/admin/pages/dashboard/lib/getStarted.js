import { __ } from "@wordpress/i18n";

/**
 * The four promises under the welcome heading. Functions, so each string is
 * translated when it is shown rather than when the bundle loads.
 */
export const PROMISE = [
  {
    step: () => __("BUILD", "foundhint-local-seo"),
    title: () => __("Your details, once", "foundhint-local-seo"),
    body: () =>
      __(
        "Name, address, hours and services live in one place.",
        "foundhint-local-seo",
      ),
  },
  {
    step: () => __("CONNECT", "foundhint-local-seo"),
    title: () => __("Link Google", "foundhint-local-seo"),
    body: () =>
      __(
        "See exactly how Google shows your business today.",
        "foundhint-local-seo",
      ),
  },
  {
    step: () => __("OPTIMIZE", "foundhint-local-seo"),
    title: () => __("Fix what matters", "foundhint-local-seo"),
    body: () =>
      __(
        "A short list of problems, most important first.",
        "foundhint-local-seo",
      ),
  },
  {
    step: () => __("TRACK", "foundhint-local-seo"),
    title: () => __("Watch it improve", "foundhint-local-seo"),
    body: () =>
      __(
        "See where you appear when people search nearby.",
        "foundhint-local-seo",
      ),
  },
];

/** Where Google sends someone to create a profile. */
export const GOOGLE_CREATE_URL = "https://business.google.com/create";
