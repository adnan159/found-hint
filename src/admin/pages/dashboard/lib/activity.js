import { __, sprintf } from "@wordpress/i18n";

/**
 * The four figures, in the design's order and colours: `color` for the
 * chart line. `views` is the sum of Google's four impression metrics
 * (server: `App\Performance\Metrics`).
 */
export const SERIES = [
  {
    key: "views",
    label: () => __("Profile views", "foundhint-local-seo"),
    short: () => __("Views", "foundhint-local-seo"),
    color: "#FF6B35",
  },
  {
    key: "calls",
    label: () => __("Calls", "foundhint-local-seo"),
    short: () => __("Calls", "foundhint-local-seo"),
    color: "#157F4B",
  },
  {
    key: "directions",
    label: () => __("Direction requests", "foundhint-local-seo"),
    short: () => __("Directions", "foundhint-local-seo"),
    color: "#B26A00",
  },
  {
    key: "clicks",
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
 * A figure's change against the period before: a short chip ("↑ 12.5%") and
 * the note beside it. Without a percentage there is no chip and the note
 * says why.
 *
 * @param {?number} change   Percent, one decimal, or null.
 * @param {Object}  report   The activity report.
 * @param {string}  key      Series key.
 * @return {{chip: ?string, note: string, tone: ?string}} Chip, note and tone.
 */
export function changeSummary(change, report, key) {
  if (!report.previous) {
    return {
      chip: null,
      note: __("No earlier period to compare", "foundhint-local-seo"),
      tone: null,
    };
  }

  if (change === null || change === undefined) {
    return {
      chip: null,
      note:
        (report.totals?.[key] ?? 0) > 0
          ? __("None in the period before", "foundhint-local-seo")
          : __("None in either period", "foundhint-local-seo"),
      tone: null,
    };
  }

  // Said in words: an arrow on "0.0%" would claim a rise.
  if (Math.abs(change) < 0.05) {
    return {
      chip: null,
      note: sprintf(
        /* translators: %d: number of days. */
        __("Same as the previous %d days", "foundhint-local-seo"),
        report.window?.days ?? 0,
      ),
      tone: null,
    };
  }

  return {
    chip: sprintf(
      change > 0
        ? /* translators: %s: percentage. */
          __("↑ %s%%", "foundhint-local-seo")
        : /* translators: %s: percentage. */
          __("↓ %s%%", "foundhint-local-seo"),
      Math.abs(change).toFixed(1),
    ),
    note: sprintf(
      /* translators: %d: number of days. */
      __("vs previous %d days", "foundhint-local-seo"),
      report.window?.days ?? 0,
    ),
    tone: change > 0 ? "up" : "down",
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
