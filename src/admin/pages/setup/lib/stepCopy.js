import { __ } from "@wordpress/i18n";

/** Each step's question and the line under it. */
export const STEP_COPY = {
  welcome: {
    title: () => __("Make sure customers find you", "foundhint-local-seo"),
    intro: () => "",
  },
  business: {
    title: () => __("Tell us about your business", "foundhint-local-seo"),
    intro: () =>
      __(
        "This is what search engines read and what customers see. You only enter it once — everything else in FoundHint reads from here.",
        "foundhint-local-seo",
      ),
  },
  location: {
    title: () => __("Where do customers find you?", "foundhint-local-seo"),
    intro: () =>
      __(
        "The address people visit. It is what puts you on the map.",
        "foundhint-local-seo",
      ),
  },
  hours: {
    title: () => __("When are you open?", "foundhint-local-seo"),
    intro: () =>
      __(
        "Leave a day as Not set if you would rather not say — that is different from being closed, and it publishes nothing.",
        "foundhint-local-seo",
      ),
  },
  services: {
    title: () => __("What do you offer?", "foundhint-local-seo"),
    intro: () =>
      __(
        "A short list is enough to start. You can add prices and details later.",
        "foundhint-local-seo",
      ),
  },
  done: {
    title: () => __("You are set up", "foundhint-local-seo"),
    intro: () =>
      __(
        "Here is what your site now knows about your business.",
        "foundhint-local-seo",
      ),
  },
};

export const STEP_LABELS = {
  welcome: () => __("Welcome", "foundhint-local-seo"),
  business: () => __("Business", "foundhint-local-seo"),
  location: () => __("Address", "foundhint-local-seo"),
  hours: () => __("Hours", "foundhint-local-seo"),
  services: () => __("Services", "foundhint-local-seo"),
  done: () => __("Finish", "foundhint-local-seo"),
};
