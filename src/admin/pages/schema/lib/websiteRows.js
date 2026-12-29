import { __ } from "@wordpress/i18n";

/** What the tab can add, in the order it is listed. `page`: on one page. */
export const websiteRows = () => [
  {
    key: "website",
    label: __("Your website", "foundhint-local-seo"),
    type: "WebSite",
    desc: __(
      "Your site name, so Google can show it above your link.",
      "foundhint-local-seo",
    ),
    where: __("Home page", "foundhint-local-seo"),
  },
  {
    key: "webpage",
    label: __("Each page", "foundhint-local-seo"),
    type: "WebPage",
    desc: __(
      "Title and description of every page, read from your page settings.",
      "foundhint-local-seo",
    ),
    where: __("Every page", "foundhint-local-seo"),
  },
  {
    key: "about",
    label: __("About page", "foundhint-local-seo"),
    type: "AboutPage",
    desc: __("Marks the page that tells your story.", "foundhint-local-seo"),
    page: true,
  },
  {
    key: "contact",
    label: __("Contact page", "foundhint-local-seo"),
    type: "ContactPage",
    desc: __(
      "Marks the page with your phone, address and booking details.",
      "foundhint-local-seo",
    ),
    page: true,
  },
  {
    key: "breadcrumbs",
    label: __("Breadcrumbs", "foundhint-local-seo"),
    type: "BreadcrumbList",
    desc: __(
      "The path to each page, shown under your link in Google.",
      "foundhint-local-seo",
    ),
    where: __("Every page except Home", "foundhint-local-seo"),
  },
];

// Which owner key covers each row (Settings → Who publishes it).
export const ROW_OWNERS = {
  website: "WebSite",
  webpage: "WebPage",
  about: "WebPage",
  contact: "WebPage",
  breadcrumbs: "BreadcrumbList",
};
