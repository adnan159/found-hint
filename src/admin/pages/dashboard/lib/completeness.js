import { __ } from "@wordpress/i18n";

/**
 * Labels for the completeness checklist. The server sends ids
 * (`App\Dashboard\Completeness`); the words live here so they translate.
 * Each has the checklist name and, for the "missing" list, what to do.
 */
const LABELS = {
  business_name: () => [
    __("Business name", "foundhint-local-seo"),
    __("Add your business name", "foundhint-local-seo"),
  ],
  primary_category: () => [
    __("Main category", "foundhint-local-seo"),
    __("Choose your main category", "foundhint-local-seo"),
  ],
  additional_categories: () => [
    __("Additional categories", "foundhint-local-seo"),
    __("Add more categories that describe what you do", "foundhint-local-seo"),
  ],
  description: () => [
    __("Description", "foundhint-local-seo"),
    __("Write a business description", "foundhint-local-seo"),
  ],
  keyword_in_description: () => [
    __("Category or city in description", "foundhint-local-seo"),
    __(
      "Mention your main category or your city in the description",
      "foundhint-local-seo",
    ),
  ],
  phone: () => [
    __("Phone", "foundhint-local-seo"),
    __("Add a phone number", "foundhint-local-seo"),
  ],
  website: () => [
    __("Website", "foundhint-local-seo"),
    __("Add your website", "foundhint-local-seo"),
  ],
  opening_hours: () => [
    __("Opening hours", "foundhint-local-seo"),
    __("Set your opening hours", "foundhint-local-seo"),
  ],
  opening_date: () => [
    __("Opening date", "foundhint-local-seo"),
    __("Add the date you opened", "foundhint-local-seo"),
  ],
  logo: () => [
    __("Logo", "foundhint-local-seo"),
    __("Add your logo", "foundhint-local-seo"),
  ],
  cover_photo: () => [
    __("Cover photo", "foundhint-local-seo"),
    __("Add a cover photo", "foundhint-local-seo"),
  ],
  other_photos: () => [
    __("Other photos", "foundhint-local-seo"),
    __("Add photos of your business", "foundhint-local-seo"),
  ],
  attributes: () => [
    __("Attributes", "foundhint-local-seo"),
    __("Answer the questions about your business", "foundhint-local-seo"),
  ],
  services: () => [
    __("Services", "foundhint-local-seo"),
    __("Add the services you offer", "foundhint-local-seo"),
  ],
  appointment_link: () => [
    __("Appointment link", "foundhint-local-seo"),
    __("Add a link where customers can book", "foundhint-local-seo"),
  ],
  messaging: () => [
    __("Messaging", "foundhint-local-seo"),
    __("Add a way for customers to message you", "foundhint-local-seo"),
  ],
  social_profiles: () => [
    __("Social profiles", "foundhint-local-seo"),
    __("Add your social profiles", "foundhint-local-seo"),
  ],
  recent_posts: () => [
    __("Recent posts", "foundhint-local-seo"),
    __("Post an update on your Google profile", "foundhint-local-seo"),
  ],
};

/**
 * The words for one checklist item.
 *
 * @param {string} id Item id from the server.
 * @return {{name: string, todo: string}} Labels; the id when unknown.
 */
export function itemLabels(id) {
  const [name, todo] = LABELS[id]?.() ?? [id, id];

  return { name, todo };
}

/**
 * Where an item is fixed: a Business screen tab, or the Posts screen.
 *
 * @param {{screen: string, tab: string}} item From the server.
 * @return {string} A route.
 */
export function itemRoute(item) {
  if (item.screen === "posts") {
    return "/posts";
  }

  return item.tab ? `/business?tab=${item.tab}` : "/business";
}

/**
 * How the percentage reads, as the design words it, and the ring's tone.
 * The word is always shown, so the colour never carries the meaning alone.
 *
 * @param {number} percent 0 to 100.
 * @return {{label: string, tone: string}} Label and tone class.
 */
export function completenessBand(percent) {
  if (percent >= 100) {
    return {
      label: __("Complete", "foundhint-local-seo"),
      tone: "var(--success)",
    };
  }

  if (percent >= 80) {
    return {
      label: __("Almost there", "foundhint-local-seo"),
      tone: "var(--success)",
    };
  }

  if (percent >= 50) {
    return { label: __("Good", "foundhint-local-seo"), tone: "var(--star)" };
  }

  return {
    label: __("Poor", "foundhint-local-seo"),
    tone: "var(--destructive)",
  };
}
