import { __, _n, sprintf } from "@wordpress/i18n";
import { placementLabel } from "./schema";

/**
 * The one-line summary under each tab's name in the tab bar.
 *
 * "…" while the numbers load; "Pro" for a tab the plan does not include;
 * "Coming in a later update" for one Pro has not shipped yet.
 *
 * @param {Object}  data
 * @param {Object}  data.plan     `{ business, locations, services }`: what
 *                                Pro serves.
 * @param {Object}  data.state    Premium's Schema Manager state.
 * @param {Object}  data.business Premium's LocalBusiness tab.
 * @return {Object} Summary text by tab key.
 */
export function tabSummaries({ plan, state, business }) {
  const pro = __("Premium", "found-hint-premium");
  const soon = __("Coming in a later update", "found-hint-premium");
  const notYet = plan.business ? soon : pro;

  const summaries = {
    organization: plan.business
      ? state?.tabs?.organization
        ? `Organization · ${placementLabel(state.tabs.organization.placement)}`
        : "…"
      : pro,
    localbusiness: plan.business
      ? business
        ? `${business.type} · ${placementLabel(business.placement)}`
        : "…"
      : pro,
    locations: plan.locations ? locationsSummary(state) : notYet,
    services: plan.services ? servicesSummary(state) : notYet,
    website: plan.website
      ? state?.tabs?.website?.ready
        ? sprintf(
            /* translators: 1: rows on, 2: all rows. */
            __("%1$d of %2$d added", "found-hint-premium"),
            state.tabs.website.on,
            state.tabs.website.total,
          )
        : "…"
      : notYet,
    // What a switched-off tab says instead of "Off · not printed": 02 under
    // a head office customers don't visit (location setup).
    offText:
      plan.business && business?.main?.visit === "no"
        ? {
            localbusiness: __(
              "Head office · described in 01",
              "found-hint-premium",
            ),
          }
        : {},
    settings: plan.settings
      ? state?.tabs?.settings?.ready
        ? state.tabs.settings.enabled
          ? __("Added to site header", "found-hint-premium")
          : __("Header output off", "found-hint-premium")
        : "…"
      : __("Who publishes it", "found-hint-premium"),
  };

  return summaries;
}

function locationsSummary(state) {
  const tab = state?.tabs?.locations;

  if (!tab) {
    return "…";
  }

  return `${sprintf(
    /* translators: %d: branches switched on. */
    _n("%d branch", "%d branches", tab.branches, "found-hint-premium"),
    tab.branches,
  )} · ${sprintf(
    /* translators: %d: pages the branches print on. */
    _n("%d page", "%d pages", tab.pages, "found-hint-premium"),
    tab.pages,
  )}`;
}

function servicesSummary(state) {
  const tab = state?.tabs?.services;

  if (!tab?.ready) {
    return "…";
  }

  return tab.check
    ? sprintf(
        /* translators: 1: active services, 2: services with something to check. */
        __("%1$d active · %2$d to check", "found-hint-premium"),
        tab.active,
        tab.check,
      )
    : sprintf(
        /* translators: %d: active services. */
        __("%d active", "found-hint-premium"),
        tab.active,
      );
}
