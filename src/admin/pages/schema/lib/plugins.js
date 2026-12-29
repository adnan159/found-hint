import { __ } from "@wordpress/i18n";

/** What a plugin means for FoundHint's schema, in words, and its tone. */
export const VERDICTS = {
  duplicate: [() => __("Duplicate found", "foundhint-local-seo"), "warn"],
  maybe: [() => __("Check it", "foundhint-local-seo"), "warn"],
  overlap: [() => __("Overlaps", "foundhint-local-seo"), "warn"],
  none: [() => __("No overlap", "foundhint-local-seo"), "ok"],
  ready: [() => __("Ready", "foundhint-local-seo"), "quiet"],
};

/** One line on what a plugin does. */
export function pluginNote(plugin) {
  if (!plugin.active) {
    return __("Supported. Not installed.", "foundhint-local-seo");
  }

  switch (plugin.verdict) {
    case "duplicate":
      return __(
        "Active on this site. Also adds business schema.",
        "foundhint-local-seo",
      );
    case "maybe":
      return __(
        "Active. It may add business schema, depending on its settings.",
        "foundhint-local-seo",
      );
    case "overlap":
      return __(
        "Active. Adds its own website and page schema; choose who publishes those under Who publishes it.",
        "foundhint-local-seo",
      );
    default:
      return plugin.reason === "products_only"
        ? __(
            "Active. Adds product schema only, which doesn't overlap.",
            "foundhint-local-seo",
          )
        : __("Active. No overlap.", "foundhint-local-seo");
  }
}

/**
 * The plugin rows (design): each one active on this site on its own row,
 * then every supported one that isn't installed on a single row.
 */
export function pluginRows(plugins) {
  const active = plugins.filter((plugin) => plugin.active);
  const absent = plugins.filter((plugin) => !plugin.active);

  return absent.length
    ? [
        ...active,
        {
          id: "not-installed",
          name: absent.map((plugin) => plugin.name).join(", "),
          active: false,
          verdict: "ready",
        },
      ]
    : active;
}
