import { __, sprintf } from "@wordpress/i18n";

/** The design's tabs: whole months ending with last month. */
export const PERIODS = [
  { key: "1", label: () => __("Last month", "foundhint-local-seo") },
  { key: "2", label: () => __("60 days", "foundhint-local-seo") },
  { key: "3", label: () => __("90 days", "foundhint-local-seo") },
];

/**
 * How many times a term was shown. Google gives small counts only as a
 * ceiling, so those read "Fewer than 15".
 *
 * @param {Object} row `{ value, threshold }`.
 * @return {string} Count text.
 */
export function timesShown(row) {
  if (row.value !== null && row.value !== undefined) {
    return Number(row.value).toLocaleString();
  }

  return sprintf(
    /* translators: %d: Google's threshold, e.g. 15. */
    __("Fewer than %d", "foundhint-local-seo"),
    row.threshold ?? 0,
  );
}

/**
 * The change column: "↑ 12%", "↓ 4%", "New", or a dash when there is no
 * real count to compare. `label` is what screen readers hear.
 *
 * @param {Object} row `{ change, new }`.
 * @return {{text: string, label: string, tone: string}} Change cell.
 */
export function changeCell(row) {
  if (row.new) {
    return {
      text: __("New", "foundhint-local-seo"),
      label: __("New this period", "foundhint-local-seo"),
      tone: "new",
    };
  }

  if (row.change === null || row.change === undefined) {
    return {
      text: "–",
      label: __("No count to compare", "foundhint-local-seo"),
      tone: "none",
    };
  }

  const up = row.change >= 0;
  const amount = Math.abs(row.change);

  return {
    text: `${up ? "↑" : "↓"} ${amount}%`,
    label: sprintf(
      up
        ? /* translators: %d: percentage. */
          __("Up %d%%", "foundhint-local-seo")
        : /* translators: %d: percentage. */
          __("Down %d%%", "foundhint-local-seo"),
      amount,
    ),
    tone: up ? "up" : "down",
  };
}

/**
 * "November" for '2026-11', in the site's language.
 *
 * @param {string} month 'YYYY-MM'.
 * @return {string} Month name.
 */
export function monthName(month) {
  const date = new Date(`${month}-01T00:00:00Z`);

  if (Number.isNaN(date.getTime())) {
    return month ?? "";
  }

  return new Intl.DateTimeFormat(document.documentElement.lang || undefined, {
    month: "long",
    timeZone: "UTC",
  }).format(date);
}
