import { __ } from "@wordpress/i18n";

/** A review longer than this is cut, with "Read more". */
export const SHORT_REVIEW = 120;

/**
 * "Jul" for '2026-07', in the site's language.
 *
 * @param {string} month 'YYYY-MM'.
 * @return {string} Short month name.
 */
export function monthLabel(month) {
  const date = new Date(`${month}-01T00:00:00Z`);

  if (Number.isNaN(date.getTime())) {
    return month;
  }

  return new Intl.DateTimeFormat(document.documentElement.lang || undefined, {
    month: "short",
    timeZone: "UTC",
  }).format(date);
}

/**
 * Up to two initials for the avatar: "Priya Natarajan" → "PN".
 *
 * @param {Object} review A review row.
 * @return {string} Initials, or "?" for an anonymous reviewer.
 */
export function initialsOf(review) {
  const name = review.is_anonymous ? "" : String(review.reviewer_name ?? "");
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (!parts.length) {
    return "?";
  }

  return parts
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

/**
 * The reviewer's name as shown, or "Anonymous".
 *
 * @param {Object} review A review row.
 * @return {string} Name.
 */
export function reviewerName(review) {
  const name = review.is_anonymous ? "" : String(review.reviewer_name ?? "");

  return name.trim() || __("Anonymous", "foundhint-local-seo");
}

/**
 * The placeholders' values for a reply, in the shape `ReplyDialog` takes —
 * the same as the Reviews screen's `replyContextFor()`.
 *
 * @param {Object} reply `{ location_name, location_city, keyword }`.
 * @return {Object} `{ locationName, locationCity, keyword }`.
 */
export function replyContext(reply) {
  return {
    locationName: reply?.location_name ?? "",
    locationCity: reply?.location_city ?? "",
    keyword: reply?.keyword ?? "",
  };
}
