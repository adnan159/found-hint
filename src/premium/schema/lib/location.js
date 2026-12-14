import { __, _n, sprintf } from "@wordpress/i18n";

/** The Location tab's clean draft. */
export const EMPTY_LOCATION_DRAFT = { overrides: {}, reset: [] };

/** The field groups, in the order they are shown. */
export const LOCATION_GROUPS = [
  ["info", () => __("Business information", "found-hint-premium")],
  ["address", () => __("Address", "found-hint-premium")],
  ["reach", () => __("Hours and reach", "found-hint-premium")],
  ["code", () => __("Branch code", "found-hint-premium")],
];

/** Fields that take a whole row. */
export const LOCATION_FULL_ROW = [
  "description",
  "street_address",
  "map_url",
  "hours",
  "areas_served",
];

// Settings kept beside the field overrides.
const SETTINGS = [
  "parent",
  "status",
  "placement",
  "post_ids",
  "schema_type",
  "inherit",
];

/** Whether the draft holds any change. */
export function isLocationDraftDirty(draft) {
  return (
    Object.keys(draft.overrides).length > 0 ||
    draft.reset.length > 0 ||
    SETTINGS.some((key) => draft[key] !== undefined)
  );
}

/** What Google needs for a branch, by key: those still empty. */
export function missingLocationFields(values) {
  return ["name", "street_address", "locality", "country"].filter(
    (key) => String(values[key] ?? "").trim() === "",
  );
}

/** Where a branch prints, for its button: off, everywhere, or N pages. */
export function pagesLine(branch) {
  if (branch.status === "inactive") {
    return __("Off", "found-hint-premium");
  }

  // The locked view has no page counts.
  if (branch.pages === null) {
    return __("On every page", "found-hint-premium");
  }

  return sprintf(
    /* translators: %d: number of pages. */
    _n("On %d page", "On %d pages", branch.pages, "found-hint-premium"),
    branch.pages,
  );
}
