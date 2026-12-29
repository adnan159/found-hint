import { __ } from "@wordpress/i18n";
import {
  AppWindowIcon,
  BracesIcon,
  Building2Icon,
  DatabaseIcon,
  DownloadIcon,
  GaugeIcon,
  HistoryIcon,
  KeyRoundIcon,
  LayoutDashboardIcon,
  MapPinIcon,
  MegaphoneIcon,
  PlugIcon,
  SearchCheckIcon,
  ServerIcon,
  SettingsIcon,
  StarIcon,
  StoreIcon,
  WrenchIcon,
} from "lucide-react";
import { GoogleMark } from "@/components/GoogleSignInButton";
import { licensePageUrl } from "@/lib/pro";

/**
 * The rows of the sidebar. Every row and sub-row carries an `icon`: it is
 * all a top-level row shows while the sidebar is collapsed.
 *
 * **Only navigation that goes somewhere is listed.** The prototype also
 * shows Landing Pages, Ranking Grid, Performance and Recommendations;
 * those have no engine behind them, and a row opening an empty screen reads
 * as a broken feature rather than an absent one. Schema, the audit and
 * Google appear here because their engines are real; the review and
 * comparison screens the prototype nests under Google do not, and are not
 * listed.
 * The same test applies to the sub-items: the prototype's
 * expandable groups are mostly decorative there, so a group survives here
 * only where its children are real destinations — the sections of the
 * Business and Settings screens, which carry matching ids.
 */
export const NAV_ITEMS = [
  {
    to: "/",
    icon: LayoutDashboardIcon,
    label: () => __("Dashboard", "foundhint-local-seo"),
    end: true,
  },
  // Setup is hidden for now — the guided wizard is being reworked, and the
  // dashboard's own "get started" section covers a new site in the meantime.
  // The route still exists (see routes.jsx), so a bookmark keeps working;
  // put this row back when the wizard returns.
  // { to: "/setup", label: () => __("Setup", "foundhint-local-seo") },
  // The business profile is one screen of collapsible sections, each a
  // click away once it is open, so it has no sub-items here.
  {
    to: "/business",
    icon: StoreIcon,
    label: () => __("Business", "foundhint-local-seo"),
  },
  // Locations and services are tabs of the Business profile — every
  // location is reached through its "Switch location" menu — so they have no
  // rows of their own here.
  {
    to: "/reviews",
    icon: StarIcon,
    label: () => __("Reviews", "foundhint-local-seo"),
  },
  {
    to: "/posts",
    icon: MegaphoneIcon,
    label: () => __("Posts", "foundhint-local-seo"),
  },
  {
    to: "/schema",
    icon: BracesIcon,
    label: () => __("Schema", "foundhint-local-seo"),
  },
  {
    to: "/audit",
    icon: SearchCheckIcon,
    label: () => __("SEO audit", "foundhint-local-seo"),
    children: [
      {
        id: "audit-score",
        icon: GaugeIcon,
        label: () => __("Score", "foundhint-local-seo"),
      },
      {
        id: "audit-findings",
        icon: WrenchIcon,
        label: () => __("What to fix", "foundhint-local-seo"),
      },
    ],
  },
  {
    to: "/google",
    icon: GoogleMark,
    label: () => __("Google", "foundhint-local-seo"),
    children: [
      {
        id: "google-client",
        icon: AppWindowIcon,
        label: () => __("Google client", "foundhint-local-seo"),
      },
      {
        id: "google-connection",
        icon: PlugIcon,
        label: () => __("Connection", "foundhint-local-seo"),
      },
      {
        id: "google-profiles",
        icon: Building2Icon,
        label: () => __("Business profiles", "foundhint-local-seo"),
      },
      {
        id: "google-mapping",
        icon: MapPinIcon,
        label: () => __("Location mapping", "foundhint-local-seo"),
      },
      {
        id: "google-import",
        icon: DownloadIcon,
        label: () => __("Import from Google", "foundhint-local-seo"),
      },
    ],
  },
  {
    to: "/settings",
    icon: SettingsIcon,
    label: () => __("Settings", "foundhint-local-seo"),
    children: [
      {
        id: "settings-data",
        icon: DatabaseIcon,
        label: () => __("Your data", "foundhint-local-seo"),
      },
      {
        id: "settings-log",
        icon: HistoryIcon,
        label: () => __("Activity log", "foundhint-local-seo"),
      },
      {
        id: "settings-system",
        icon: ServerIcon,
        label: () => __("System", "foundhint-local-seo"),
      },
    ],
  },
  // With Premium installed, Freemius's licence page in a new tab (`href`);
  // without it, the app's screen about Premium.
  {
    to: "/licence",
    href: licensePageUrl,
    icon: KeyRoundIcon,
    label: () => __("Licence", "foundhint-local-seo"),
  },
];
