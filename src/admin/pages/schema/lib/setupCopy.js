import { __, _n, sprintf } from "@wordpress/i18n";

/**
 * The words around one step of Location setup.
 *
 * @param {Object} form From `useLocationSetup`.
 * @return {{title: string, sub: string, foot: string}} Its words.
 */
export function setupCopy({
  step,
  profiles,
  mainName,
  visit,
  branches,
  others,
}) {
  const titles = {
    1: __("Which one is your main business?", "foundhint-local-seo"),
    2: __("Do customers visit this location?", "foundhint-local-seo"),
    3: __("Confirm the other profiles", "foundhint-local-seo"),
  };
  const subs = {
    1: sprintf(
      /* translators: %d: Google profiles found. */
      _n(
        "FoundHint found %d Google profile. Your main business carries the brand schema on your home page, and the others link to it.",
        "FoundHint found %d Google profiles. Your main business carries the brand schema on your home page, and the others link to it.",
        profiles.length,
        "foundhint-local-seo",
      ),
      profiles.length,
    ),
    2: sprintf(
      /* translators: %s: the main business. */
      __("This decides how FoundHint describes %s.", "foundhint-local-seo"),
      mainName,
    ),
    3: __(
      "FoundHint suggested a role for each one from its website. Branches publish here, on their own page. Separate businesses publish on their own website.",
      "foundhint-local-seo",
    ),
  };
  const foot = {
    1: __(
      "You can change roles later from the Locations tab.",
      "foundhint-local-seo",
    ),
    2:
      visit === "yes"
        ? __(
            "Main business uses LocalBusiness schema (02).",
            "foundhint-local-seo",
          )
        : __(
            "Main business is described in 01 Organization schema.",
            "foundhint-local-seo",
          ),
    3: [
      sprintf(
        /* translators: %d: branches. */
        _n("%d branch", "%d branches", branches.length, "foundhint-local-seo"),
        branches.length,
      ),
      sprintf(
        /* translators: %d: separate businesses. */
        __("%d separate", "foundhint-local-seo"),
        others.length - branches.length,
      ),
    ].join(" · "),
  };

  return { title: titles[step], sub: subs[step], foot: foot[step] };
}
