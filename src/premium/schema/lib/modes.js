import { __ } from "@wordpress/i18n";

/** How each "Who publishes it" choice reads. */
export const MODE_LABELS = {
  auto: () => __("Automatic", "found-hint-premium"),
  plugin: () => __("FoundHint publishes it", "found-hint-premium"),
  seo_plugin: () => __("My SEO plugin publishes it", "found-hint-premium"),
  disabled: () => __("Nobody publishes it", "found-hint-premium"),
};

export const MODE_HINTS = {
  auto: () =>
    __(
      "FoundHint publishes the markup unless it finds another plugin already doing it.",
      "found-hint-premium",
    ),
  plugin: () =>
    __(
      "Always publish, even if something else might be publishing too.",
      "found-hint-premium",
    ),
  seo_plugin: () =>
    __(
      "Never publish. Use this when your SEO plugin already describes the business.",
      "found-hint-premium",
    ),
  disabled: () =>
    __(
      "No local business markup is published from this site.",
      "found-hint-premium",
    ),
};
