import { __ } from "@wordpress/i18n";

/**
 * The words for the audit's ids, and where each finding is fixed. The server
 * sends ids (`App\Audit`); the words live here so they translate.
 */

/** The score's band: its word, and the ring's colour. */
const BANDS = {
  needs_work: () => [
    __("Needs work", "foundhint-local-seo"),
    "var(--destructive)",
  ],
  fair: () => [__("Fair", "foundhint-local-seo"), "var(--star)"],
  good: () => [__("Good", "foundhint-local-seo"), "var(--success)"],
  excellent: () => [__("Excellent", "foundhint-local-seo"), "var(--success)"],
};

export function bandOf(id) {
  const [label, tone] = BANDS[id]?.() ?? [id, "var(--primary)"];

  return { label, tone };
}

/** A category bar's colour, by the same limits as the score's bands. */
export function percentTone(percent) {
  if (percent >= 70) {
    return "var(--success)";
  }

  return percent >= 50 ? "var(--star)" : "var(--destructive)";
}

const CATEGORIES = {
  business: () => __("Business", "foundhint-local-seo"),
  location: () => __("Location", "foundhint-local-seo"),
  hours: () => __("Hours", "foundhint-local-seo"),
  // Only in runs stored before schema moved to Premium.
  schema: () => __("Schema", "foundhint-local-seo"),
  website: () => __("Website", "foundhint-local-seo"),
  technical: () => __("Google", "foundhint-local-seo"),
};

export const categoryLabel = (id) => CATEGORIES[id]?.() ?? id;

/** A severity's word and its tag tone (`tagTones`). */
const SEVERITIES = {
  critical: () => [__("Critical", "foundhint-local-seo"), "bad"],
  high: () => [__("High", "foundhint-local-seo"), "accent"],
  medium: () => [__("Medium", "foundhint-local-seo"), "quiet"],
  low: () => [__("Low", "foundhint-local-seo"), "quiet"],
};

export function severityOf(id) {
  const [label, tone] = SEVERITIES[id]?.() ?? [id, "quiet"];

  return { label, tone };
}

/** What each rule checks, for the list of checks that passed. */
const RULES = {
  "business.name": () => __("Business name", "foundhint-local-seo"),
  "business.phone": () => __("Phone number", "foundhint-local-seo"),
  "business.type": () => __("Business type", "foundhint-local-seo"),
  "business.description": () => __("Description", "foundhint-local-seo"),
  "business.logo": () => __("Logo", "foundhint-local-seo"),
  "business.services": () => __("Services", "foundhint-local-seo"),
  "location.address": () => __("Address", "foundhint-local-seo"),
  "location.coordinates": () => __("Map coordinates", "foundhint-local-seo"),
  "location.primary": () => __("One main location", "foundhint-local-seo"),
  "location.status": () => __("Location is open", "foundhint-local-seo"),
  "hours.set": () => __("Opening hours", "foundhint-local-seo"),
  "hours.complete": () => __("Every day has hours", "foundhint-local-seo"),
  "website.address": () => __("Website address", "foundhint-local-seo"),
  "website.secure": () => __("Secure website (https)", "foundhint-local-seo"),
  "website.social": () => __("Social profiles", "foundhint-local-seo"),
  "technical.google_connected": () =>
    __("Google is connected", "foundhint-local-seo"),
  "technical.google_mapped": () =>
    __("Linked to a Google profile", "foundhint-local-seo"),
  "technical.google_name": () =>
    __("Name matches Google", "foundhint-local-seo"),
  "technical.google_phone": () =>
    __("Phone matches Google", "foundhint-local-seo"),
};

// A rule added through a filter has no words here: its id is all there is.
export const ruleLabel = (id) => RULES[id]?.() ?? id;

/** The screen, and tab, that holds what each finding is about. */
const ROUTES = {
  "business.name": "/business?tab=info",
  "business.phone": "/business?tab=info",
  "business.type": "/business/details",
  "business.description": "/business?tab=info",
  "business.logo": "/business?tab=media",
  "business.services": "/business?tab=services",
  "location.address": "/business?tab=address",
  "location.coordinates": "/business?tab=address",
  "hours.set": "/business?tab=hours",
  "hours.complete": "/business?tab=hours",
  "website.address": "/business?tab=info",
  "website.secure": "/business?tab=info",
  "website.social": "/business?tab=social",
  "technical.google_connected": "/google",
  "technical.google_mapped": "/google",
  "technical.google_name": "/business?tab=info",
  "technical.google_phone": "/business?tab=info",
};

/**
 * Where a finding is fixed by hand.
 *
 * @param {string} ruleId
 * @return {{to: string, label: string}|null} Null when no screen holds it.
 */
export function fixLink(ruleId) {
  const to = ROUTES[ruleId];

  if (!to) {
    return null;
  }

  return {
    to,
    label:
      to === "/google"
        ? __("Open Google", "foundhint-local-seo")
        : __("Open Business", "foundhint-local-seo"),
  };
}

/** Points, to one decimal at most. */
export const points = (value) => Math.round(value * 10) / 10;

/**
 * The change since the run before this one.
 *
 * @param {Object}   audit   The run on screen.
 * @param {Object[]} history Finished runs, newest first.
 * @return {number|null} Null when there is no earlier run.
 */
export function changeSince(audit, history) {
  const previous = history.find((run) => run.id !== audit.id);

  return previous ? audit.score - previous.score : null;
}
