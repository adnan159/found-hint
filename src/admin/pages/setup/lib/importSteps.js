import { __ } from "@wordpress/i18n";

const STEP_LABELS = {
  identity: () =>
    __("Business name, description and opening date", "foundhint-local-seo"),
  category: () => __("Category", "foundhint-local-seo"),
  address: () => __("Address and map pin", "foundhint-local-seo"),
  contact: () => __("Phone numbers and website", "foundhint-local-seo"),
  hours: () => __("Opening hours", "foundhint-local-seo"),
  services: () => __("Services", "foundhint-local-seo"),
};

const STATUS = {
  waiting: () => __("Waiting", "foundhint-local-seo"),
  running: () => __("Importing…", "foundhint-local-seo"),
  imported: () => __("Imported", "foundhint-local-seo"),
  unchanged: () => __("Already up to date", "foundhint-local-seo"),
  empty: () => __("Nothing on Google", "foundhint-local-seo"),
  failed: () => __("Not imported", "foundhint-local-seo"),
};

// The order to fall back on if the list cannot be read; the server's own
// list is used when it can.
export const DEFAULT_STEPS = Object.keys(STEP_LABELS).map((id) => ({ id }));

export const stepLabel = (id) => STEP_LABELS[id]?.() ?? id;

export const statusLabel = (state) => STATUS[state]?.() ?? "";

/** Whether a step has been dealt with, whatever it found. */
export const isSettled = (state) =>
  ["imported", "unchanged", "empty"].includes(state);
