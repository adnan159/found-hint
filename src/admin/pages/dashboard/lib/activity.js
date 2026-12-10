import { __, sprintf } from "@wordpress/i18n";

/**
 * The four figures, in the design's order and colours: `color` for the
 * chart line, `tint` / `ink` for the card's icon. `views` is the sum of
 * Google's four impression metrics (server: `App\Performance\Metrics`).
 */
export const SERIES = [
  {
    key: "views",
    tint: "#FFF1EB",
    ink: "#D8521F",
    label: () => __("Profile views", "foundhint-local-seo"),
    short: () => __("Views", "foundhint-local-seo"),
    color: "#FF6B35",
  },
  {
    key: "calls",
    tint: "#E8F3ED",
    ink: "#157F4B",
    label: () => __("Calls", "foundhint-local-seo"),
    short: () => __("Calls", "foundhint-local-seo"),
    color: "#157F4B",
  },
  {
    key: "directions",
    tint: "#FBF0DE",
    ink: "#B26A00",
    label: () => __("Direction requests", "foundhint-local-seo"),
    short: () => __("Directions", "foundhint-local-seo"),
    color: "#B26A00",
  },
  {
    key: "clicks",
    tint: "#E7EFF6",
    ink: "#2A5D8F",
    label: () => __("Website clicks", "foundhint-local-seo"),
    short: () => __("Website clicks", "foundhint-local-seo"),
    color: "#2A5D8F",
  },
];

/** The ranges the server offers, plus Custom for the activity cards. */
export const RANGES = ["7D", "30D", "3M", "6M", "1Y", "18M"];

/**
 * A range's button text. Short codes read the same in every language, so
 * only Custom is translated.
 *
 * @param {string} range Range key.
 * @return {string} Label.
 */
export function rangeLabel(range) {
  return range === "custom" ? __("Custom", "foundhint-local-seo") : range;
}

/**
 * A 'Y-m-d' date as "Dec 8", in the site's language. Dates are Google's
 * calendar days, so they are read and shown in UTC.
 *
 * @param {string}  date      'Y-m-d'.
 * @param {boolean} withYear  Add the year.
 * @return {string} Label.
 */
export function dayLabel(date, withYear = false) {
  const parsed = new Date(`${date}T00:00:00Z`);

  if (!date || Number.isNaN(parsed.getTime())) {
    return date ?? "";
  }

  return new Intl.DateTimeFormat(document.documentElement.lang || undefined, {
    month: "short",
    day: "numeric",
    ...(withYear ? { year: "numeric" } : {}),
    timeZone: "UTC",
  }).format(parsed);
}

/**
 * 1840 → "1.8K", in the site's language.
 *
 * @param {number} value Count.
 * @return {string} Short number.
 */
export function compactNumber(value) {
  return new Intl.NumberFormat(document.documentElement.lang || undefined, {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(Number(value) || 0);
}

/**
 * What a figure's chip says: the change against the period before, or why
 * there is none. The arrow is spelled out for screen readers.
 *
 * @param {?number} change   Percent, one decimal, or null.
 * @param {Object}  report   The activity report.
 * @param {string}  key      Series key.
 * @return {{text: string, tone: string}} Chip text and tone.
 */
export function changeChip(change, report, key) {
  if (!report.previous) {
    return {
      text: __("No earlier period to compare", "foundhint-local-seo"),
      tone: "neutral",
    };
  }

  if (change === null || change === undefined) {
    return {
      text:
        (report.totals?.[key] ?? 0) > 0
          ? __("None in the period before", "foundhint-local-seo")
          : __("None in either period", "foundhint-local-seo"),
      tone: "neutral",
    };
  }

  const days = report.window?.days ?? 0;

  return {
    text: sprintf(
      change >= 0
        ? /* translators: 1: percentage, 2: number of days. */
          __("↑ %1$s%% vs previous %2$d days", "foundhint-local-seo")
        : /* translators: 1: percentage, 2: number of days. */
          __("↓ %1$s%% vs previous %2$d days", "foundhint-local-seo"),
      Math.abs(change).toFixed(1),
      days,
    ),
    tone: change >= 0 ? "up" : "down",
  };
}

/**
 * The raw data as CSV rows: one per point, oldest first.
 *
 * @param {Object} report The activity report.
 * @return {{header: string[], rows: Array<Array>}} For `csvText()`.
 */
export function rawRows(report) {
  const weekly = report.step === "week";

  return {
    header: [
      weekly
        ? __("Week starting", "foundhint-local-seo")
        : __("Date", "foundhint-local-seo"),
      ...(weekly ? [__("Week ending", "foundhint-local-seo")] : []),
      ...SERIES.map((series) => series.label()),
    ],
    rows: (report.points ?? []).map((point) => [
      point.from,
      ...(weekly ? [point.to] : []),
      ...SERIES.map((series) => point[series.key]),
    ]),
  };
}
