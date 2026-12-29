import { __, _n, sprintf } from "@wordpress/i18n";

/**
 * "Read 3 locations across 1 account." — both halves counted separately,
 * because a single format string cannot pluralise two numbers at once and
 * "1 accounts" is the kind of thing that makes a product look unfinished.
 *
 * @param {{locations: number, accounts: number}} counts What the sync found.
 * @return {string} A sentence.
 */
export function summarise(counts) {
  const locations = counts.locations ?? 0;
  const accounts = counts.accounts ?? 0;

  return sprintf(
    /* translators: 1: e.g. "3 locations", 2: e.g. "1 account". */
    __("Read %1$s across %2$s.", "foundhint-local-seo"),
    sprintf(
      /* translators: %d: number of Google locations. */
      _n("%d location", "%d locations", locations, "foundhint-local-seo"),
      locations,
    ),
    sprintf(
      /* translators: %d: number of Google accounts. */
      _n("%d account", "%d accounts", accounts, "foundhint-local-seo"),
      accounts,
    ),
  );
}

/** Google's state of a profile, and the dot it is shown with. */
const VERIFICATION = {
  OK: () => [__("Ready", "foundhint-local-seo"), "ok"],
  PENDING_EDITS: () => [__("Pending edits", "foundhint-local-seo"), "warn"],
  LIMITED: () => [__("Limited", "foundhint-local-seo"), "warn"],
};

export function verification(state) {
  const [label, tone] = VERIFICATION[state]?.() ?? [state, "quiet"];

  return { label, tone };
}

export const profileName = (profile) => profile.title || profile.location_name;
