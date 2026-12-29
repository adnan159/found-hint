import { __ } from "@wordpress/i18n";

/** What each importable detail is called. */
export function fieldLabel(key) {
  switch (key) {
    case "name":
      return __("Business name", "foundhint-local-seo");
    case "address":
      return __("Address", "foundhint-local-seo");
    case "phone":
      return __("Phone", "foundhint-local-seo");
    case "additional_phones":
      return __("Additional phone numbers", "foundhint-local-seo");
    case "website":
      return __("Website", "foundhint-local-seo");
    case "description":
      return __("Description", "foundhint-local-seo");
    case "opening_date":
      return __("Opening date", "foundhint-local-seo");
    case "hours":
      return __("Opening hours", "foundhint-local-seo");
    case "categories":
      return __("Google categories", "foundhint-local-seo");
    case "business_type":
      return __("Business type", "foundhint-local-seo");
    case "social":
      return __("Social profiles", "foundhint-local-seo");
    case "booking":
      return __("Booking and chat links", "foundhint-local-seo");
    case "services":
      return __("Services", "foundhint-local-seo");
    case "coordinates":
      return __("Map position", "foundhint-local-seo");
    case "service_area":
      return __("Service area", "foundhint-local-seo");
    default:
      return key;
  }
}

/**
 * What a tick changes: this location, or the business every location shares.
 *
 * Worth saying on a site with branches — importing a second shop's name
 * would otherwise rename the whole business without warning.
 */
export function scopeLabel(scope) {
  switch (scope) {
    case "business":
      return __("Shared by all locations", "foundhint-local-seo");
    case "services":
      return __("Added to your services", "foundhint-local-seo");
    default:
      return __("This location", "foundhint-local-seo");
  }
}
