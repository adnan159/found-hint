import { __ } from "@wordpress/i18n";

/** The Schema Manager's per-field error codes. */
const FIELDS = {
  "schema.business.kind.invalid": () =>
    __("Choose Organization or LocalBusiness.", "found-hint-premium"),
  "schema.business.type.invalid": () =>
    __("Choose a business type from the list.", "found-hint-premium"),
  "schema.business.name.required": () =>
    __("Enter the name customers know you by.", "found-hint-premium"),
  "schema.business.name.too_long": () =>
    __("A name can be 200 characters at most.", "found-hint-premium"),
  "schema.business.url.invalid": () =>
    __(
      "Enter a full web address, starting with https://",
      "found-hint-premium",
    ),
  "schema.business.logo.invalid": () =>
    __("Enter the full web address of your logo image.", "found-hint-premium"),
  "schema.business.map_url.invalid": () =>
    __(
      "Use a Google Maps link, such as https://maps.google.com/?cid=…",
      "found-hint-premium",
    ),
  "schema.business.telephone.invalid": () =>
    __(
      "Enter a phone number with its country code, such as +880 1712-345670.",
      "found-hint-premium",
    ),
  "schema.business.price_range.too_long": () =>
    __("A price range can be 100 characters at most.", "found-hint-premium"),
  "schema.business.description.too_long": () =>
    __("Google allows 750 characters in a description.", "found-hint-premium"),
  "schema.business.street_address.too_long": () =>
    __("That address line is too long.", "found-hint-premium"),
  "schema.business.locality.too_long": () =>
    __("That city name is too long.", "found-hint-premium"),
  "schema.business.region.too_long": () =>
    __("That region name is too long.", "found-hint-premium"),
  "schema.business.postal_code.too_long": () =>
    __("That postal code is too long.", "found-hint-premium"),
  "schema.business.country.invalid": () =>
    __(
      "Use the two-letter country code, such as BD or US.",
      "found-hint-premium",
    ),
  "schema.business.latitude.invalid": () =>
    __("Latitude is a number between -90 and 90.", "found-hint-premium"),
  "schema.business.longitude.invalid": () =>
    __("Longitude is a number between -180 and 180.", "found-hint-premium"),
  "schema.business.areas_served.too_many": () =>
    __("List up to 50 places.", "found-hint-premium"),
  "schema.business.social.invalid": () =>
    __(
      "Put one link per line, each starting with https://",
      "found-hint-premium",
    ),
  "schema.business.legal_name.too_long": () =>
    __("A legal name can be 200 characters at most.", "found-hint-premium"),
  "schema.business.alternate_name.too_long": () =>
    __(
      "An alternate name can be 200 characters at most.",
      "found-hint-premium",
    ),
  "schema.business.founder.too_long": () =>
    __("A founder's name can be 200 characters at most.", "found-hint-premium"),
  "schema.business.email.invalid": () =>
    __(
      "Enter an email address, such as hello@example.com.",
      "found-hint-premium",
    ),
  "schema.business.contact_email.invalid": () =>
    __(
      "Enter an email address, such as support@example.com.",
      "found-hint-premium",
    ),
  "schema.business.founding_date.invalid": () =>
    __(
      "Enter the date as YYYY-MM-DD, such as 2019-03-01. A year, or a year and month, also works.",
      "found-hint-premium",
    ),
  "schema.business.founding_date.future": () =>
    __("A founding date can't be in the future.", "found-hint-premium"),
  "schema.business.knows_about.too_long": () =>
    __("Keep each topic to 100 characters or fewer.", "found-hint-premium"),
  "schema.business.knows_about.too_many": () =>
    __(
      "List 10 topics at most — the ones you are really known for.",
      "found-hint-premium",
    ),
  "schema.business.contact_type.invalid": () =>
    __("Choose a contact type from the list.", "found-hint-premium"),
  "schema.business.contact_telephone.invalid": () =>
    __(
      "Enter a phone number with 7 to 15 digits, such as +880 1518-984873.",
      "found-hint-premium",
    ),
  "schema.business.contact_telephone.not_international": () =>
    __(
      "Add the country code, such as +880 1518-984873, or set the country, so the number can be written in international form.",
      "found-hint-premium",
    ),
  "schema.business.contact_languages.too_long": () =>
    __("Keep each language to 40 characters or fewer.", "found-hint-premium"),
  "schema.business.contact_languages.too_many": () =>
    __("List 10 languages at most.", "found-hint-premium"),
  "schema.business.social.too_many": () =>
    __("List 20 profile links at most.", "found-hint-premium"),
  "schema.website.page.required": () =>
    __("Choose the page for this row, or switch it off.", "found-hint-premium"),
  "schema.website.page.invalid": () =>
    __("Choose a published page.", "found-hint-premium"),
  "schema.website.name.too_long": () =>
    __("A name can be 200 characters at most.", "found-hint-premium"),
  "schema.output.mode.invalid": () =>
    __("Choose an option from the list.", "found-hint-premium"),
  "schema.output.placement.invalid": () =>
    __("Choose the head or the end of the page.", "found-hint-premium"),
  "schema.location.role.invalid": () =>
    __("Choose Branch or Separate.", "found-hint-premium"),
  "schema.location.role.not_a_profile": () =>
    __("That isn't one of your other Google profiles.", "found-hint-premium"),
  "schema.location.type.invalid": () =>
    __("Choose a business type from the list.", "found-hint-premium"),
  "schema.location.page.not_found": () =>
    __("That page no longer exists. Choose another.", "found-hint-premium"),
  "schema.location.page.no_name": () =>
    __(
      "Give this branch a name first; the page is named after it.",
      "found-hint-premium",
    ),
  "schema.main.location.invalid": () =>
    __("Choose one of your locations.", "found-hint-premium"),
  "schema.main.name.required": () =>
    __("Enter your head office's name.", "found-hint-premium"),
  "schema.main.name.too_long": () =>
    __("A name can be 200 characters at most.", "found-hint-premium"),
  "schema.main.address.too_long": () =>
    __("An address can be 255 characters at most.", "found-hint-premium"),
  "schema.main.website.invalid": () =>
    __(
      "Enter the website's full address, starting with https://.",
      "found-hint-premium",
    ),
  "schema.business.telephone.not_international": () =>
    __(
      "Add the country code, such as +880 1518-984873, or set the country, so the number can be written in international form.",
      "found-hint-premium",
    ),
  "schema.business.logo.external": () =>
    __(
      "Choose the logo from your Media Library, so your site serves it.",
      "found-hint-premium",
    ),
  "schema.business.images.external": () =>
    __(
      "Choose photos from your Media Library, so your site serves them.",
      "found-hint-premium",
    ),
  fhintpremium_photo_not_found: () =>
    __("That photo is not on your Google profile.", "found-hint-premium"),
  fhintpremium_photo_download_failed: () =>
    __(
      "The photo could not be downloaded from Google. Try again.",
      "found-hint-premium",
    ),
  fhintpremium_photo_not_image: () =>
    __("Google sent something that is not a photo.", "found-hint-premium"),
  fhintpremium_photo_import_failed: () =>
    __(
      "The photo could not be added to your Media Library.",
      "found-hint-premium",
    ),
  "schema.business.images.invalid": () =>
    __("Every image must be a web address.", "found-hint-premium"),
  "schema.business.images.too_many": () =>
    __("Choose up to 10 images.", "found-hint-premium"),
  "schema.business.visit_mode.invalid": () =>
    __("Choose where customers visit you.", "found-hint-premium"),
  "schema.business.extra.invalid": () =>
    __("That value is not one this field accepts.", "found-hint-premium"),
  "schema.location.email.invalid": () =>
    __(
      "Enter an email address, such as branch@example.com.",
      "found-hint-premium",
    ),
  "schema.location.branch_code.too_long": () =>
    __("A branch code can be 60 characters at most.", "found-hint-premium"),
  "schema.location.parent.invalid": () =>
    __("Choose your business, or not part of a group.", "found-hint-premium"),
  "schema.location.status.invalid": () =>
    __("Switch the branch on or off.", "found-hint-premium"),
  "schema.service.name.required": () =>
    __("Give the service a name.", "found-hint-premium"),
  "schema.service.name.too_long": () =>
    __("A service name can be 255 characters at most.", "found-hint-premium"),
  "schema.service.description.too_long": () =>
    __(
      "Keep the short description to 300 characters or fewer.",
      "found-hint-premium",
    ),
  "schema.service.service_type.too_long": () =>
    __("A category can be 100 characters at most.", "found-hint-premium"),
  "schema.service.status.invalid": () =>
    __("Switch the service on or off.", "found-hint-premium"),
  "schema.service.image.invalid": () =>
    __(
      "Enter the image's full web address, starting with https://.",
      "found-hint-premium",
    ),
  "schema.service.provider.invalid": () =>
    __("Choose who provides this service.", "found-hint-premium"),
  "schema.service.provider.branch_required": () =>
    __("Choose at least one branch.", "found-hint-premium"),
  "schema.service.person.too_long": () =>
    __(
      "A provider's name can be 200 characters at most.",
      "found-hint-premium",
    ),
  "schema.service.person.invalid": () =>
    __("Choose a person or a partner company.", "found-hint-premium"),
  "schema.service.areas.too_many": () =>
    __("A service can list 20 places at most.", "found-hint-premium"),
  "schema.service.areas.too_long": () =>
    __("A place name can be 191 characters at most.", "found-hint-premium"),
  "schema.service.areas.invalid": () =>
    __("Choose what kind of place it is.", "found-hint-premium"),
  "schema.service.page.invalid": () =>
    __(
      "Enter the page's full web address, starting with https://.",
      "found-hint-premium",
    ),
  "schema.service.page.not_found": () =>
    __("That page no longer exists. Choose another.", "found-hint-premium"),
  "schema.service.pricing.invalid": () =>
    __("Choose how the price is shown.", "found-hint-premium"),
  "schema.service.price.required": () =>
    __("Enter a price, or choose No price.", "found-hint-premium"),
  "schema.service.price.invalid": () =>
    __("Enter a price as a number, such as 1500.", "found-hint-premium"),
  "schema.service.price_max.required": () =>
    __("Enter the top of the range.", "found-hint-premium"),
  "schema.service.price_max.below_min": () =>
    __("The top of the range must be above its start.", "found-hint-premium"),
  "schema.service.currency.invalid": () =>
    __("Choose a currency.", "found-hint-premium"),
  "schema.placement.invalid": () =>
    __("Choose where the schema is added.", "found-hint-premium"),
};

/** A whole request's codes. */
const REQUESTS = {
  fhintpremium_cannot_publish_pages: () =>
    __(
      "Your account can't publish pages, so FoundHint can't create one. Use an existing page instead.",
      "found-hint-premium",
    ),
  fhintpremium_page_not_created: () =>
    __(
      "The page couldn't be created. Try again, or use an existing page.",
      "found-hint-premium",
    ),
};

// A branch field shares the business field's wording.
const branchFields = Object.fromEntries(
  Object.entries(FIELDS).map(([code, message]) => [
    code.replace("schema.business.", "schema.location."),
    message,
  ]),
);

/** For `addErrorMessages()` (`@/lib/errors`). */
export const SCHEMA_ERRORS = {
  fields: { ...branchFields, ...FIELDS },
  requests: REQUESTS,
};
