import { __, sprintf } from "@wordpress/i18n";

/**
 * The System card's rows: `[label, value, tone]`. `tone` is a status dot's,
 * on the one row that can be wrong.
 *
 * @param {Object} system `meta.system` from `GET /settings`.
 * @return {Array[]} Rows.
 */
export function systemRows(system) {
  return [
    [__("Plugin version", "foundhint-local-seo"), system.plugin_version],
    [__("Database version", "foundhint-local-seo"), system.db_version],
    [
      __("Tables", "foundhint-local-seo"),
      system.db_needs_install
        ? sprintf(
            /* translators: %s: comma-separated list of missing table names. */
            __("Missing: %s", "foundhint-local-seo"),
            (system.tables_missing ?? []).join(", "),
          )
        : sprintf(
            /* translators: %d: number of database tables. */
            __("%d present", "foundhint-local-seo"),
            system.tables_total ?? 0,
          ),
      system.db_needs_install ? "bad" : "ok",
    ],
    [__("PHP version", "foundhint-local-seo"), system.php_version],
    [__("WordPress version", "foundhint-local-seo"), system.wp_version],
    [__("Time zone", "foundhint-local-seo"), system.timezone],
  ];
}

/** The same rows as plain text, one to a line, to paste into a message. */
export const systemText = (system) =>
  systemRows(system)
    .map(([label, value]) => `${label}: ${value || "—"}`)
    .join("\n");
