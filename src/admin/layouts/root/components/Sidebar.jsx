import { useEffect, useState } from "react";
import { __ } from "@wordpress/i18n";
import { ChevronDownIcon } from "lucide-react";
import { NavLink, useLocation, useNavigate } from "react-router";
import { cn } from "cn";
import logoUrl from "@/assets/foundhint-icon.png";
import { licensePageUrl } from "@/lib/pro";

/**
 * Primary navigation.
 *
 * Every value here was measured from the prototype's own rendered styles
 * rather than judged by eye: a white 236px panel closed by a 2px
 * `rgb(32 30 29 / 40%)` rule, rows uppercase 12.5px/800 separated by
 * `#eae7e7` hairlines, and an active row in `#fff1eb` on `#8a3b12` behind a
 * 3px `#ff6b35` bar. The prototype also sets the active row larger and
 * indents it further; that is deliberately not done here, because it makes
 * the list jump on every navigation.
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
const NAV_ITEMS = [
  { to: "/", label: () => __("Dashboard", "foundhint-local-seo"), end: true },
  // Setup is hidden for now — the guided wizard is being reworked, and the
  // dashboard's own "get started" section covers a new site in the meantime.
  // The route still exists (see routes.jsx), so a bookmark keeps working;
  // put this row back when the wizard returns.
  // { to: "/setup", label: () => __("Setup", "foundhint-local-seo") },
  // The business profile is one screen of collapsible sections, each a
  // click away once it is open, so it has no sub-items here.
  {
    to: "/business",
    label: () => __("Business", "foundhint-local-seo"),
  },
  // Locations and services are tabs of the Business profile — every
  // location is reached through its "Switch location" menu — so they have no
  // rows of their own here.
  {
    to: "/reviews",
    label: () => __("Reviews", "foundhint-local-seo"),
  },
  {
    to: "/posts",
    label: () => __("Posts", "foundhint-local-seo"),
  },
  {
    to: "/schema",
    label: () => __("Schema", "foundhint-local-seo"),
  },
  {
    to: "/audit",
    label: () => __("SEO audit", "foundhint-local-seo"),
    children: [
      { id: "audit-score", label: () => __("Score", "foundhint-local-seo") },
      {
        id: "audit-findings",
        label: () => __("What to fix", "foundhint-local-seo"),
      },
    ],
  },
  {
    to: "/google",
    label: () => __("Google", "foundhint-local-seo"),
    children: [
      {
        id: "google-client",
        label: () => __("Google client", "foundhint-local-seo"),
      },
      {
        id: "google-connection",
        label: () => __("Connection", "foundhint-local-seo"),
      },
      {
        id: "google-profiles",
        label: () => __("Business profiles", "foundhint-local-seo"),
      },
      {
        id: "google-mapping",
        label: () => __("Location mapping", "foundhint-local-seo"),
      },
      {
        id: "google-import",
        label: () => __("Import from Google", "foundhint-local-seo"),
      },
    ],
  },
  {
    to: "/settings",
    label: () => __("Settings", "foundhint-local-seo"),
    children: [
      {
        id: "settings-data",
        label: () => __("Your data", "foundhint-local-seo"),
      },
      {
        id: "settings-log",
        label: () => __("Activity log", "foundhint-local-seo"),
      },
      {
        id: "settings-system",
        label: () => __("System", "foundhint-local-seo"),
      },
    ],
  },
  // With Premium installed, Freemius's licence page in a new tab (`href`);
  // without it, the app's screen about Premium.
  {
    to: "/licence",
    href: licensePageUrl,
    label: () => __("Licence", "foundhint-local-seo"),
  },
];

// Size, weight and padding are the same for every row, active or not: a row
// that grows when it is chosen pushes the ones below it and the list jumps.
const ROW_BASE =
  "fhint:block fhint:w-full fhint:border-b fhint:border-b-sidebar-border fhint:border-l-3 fhint:py-[11px] fhint:pr-3.5 fhint:pl-3.5 fhint:text-left fhint:text-[12.5px] fhint:font-extrabold fhint:tracking-[0.02em] fhint:uppercase fhint:no-underline";

const SUB_ROW =
  "fhint:block fhint:w-full fhint:cursor-pointer fhint:border-l-3 fhint:border-l-transparent fhint:py-[9px] fhint:pr-3.5 fhint:pl-[17px] fhint:text-left fhint:text-sm fhint:font-medium fhint:text-sidebar-sub-foreground fhint:no-underline fhint:hover:bg-muted";

const rowClasses = (isActive) =>
  cn(
    ROW_BASE,
    isActive
      ? "fhint:border-l-sidebar-primary fhint:bg-sidebar-accent fhint:text-sidebar-accent-foreground"
      : "fhint:border-l-transparent fhint:text-sidebar-foreground fhint:hover:bg-muted",
  );

/**
 * Scroll a section into view and put focus on its heading.
 *
 * Returns false when the section is not on the page yet, which is how the
 * caller knows to keep waiting.
 *
 * @param {string} id Section element id.
 * @return {boolean} Whether the section was found.
 */
function revealSection(id) {
  const el = document.getElementById(id);

  if (!el) {
    return false;
  }

  // A collapsed disclosure would otherwise be jumped to and show nothing
  // but its own title — the sidebar promised that section, so open it.
  if (el.tagName === "DETAILS") {
    el.open = true;
  }

  el.scrollIntoView({ behavior: "smooth", block: "start" });

  const heading = el.querySelector("[data-slot='card-title']") ?? el;

  heading.setAttribute("tabindex", "-1");
  heading.focus({ preventScroll: true });

  return true;
}

/**
 * A top-level row whose children are sections of the screen it opens.
 *
 * The group expands on its own when its screen is the current one, so the
 * sections of the page you are looking at are always listed without a
 * second click, and collapses again when you leave.
 */
function NavGroup({ item }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isActive = pathname === item.to;
  const [open, setOpen] = useState(isActive);
  const [pending, setPending] = useState(null);

  useEffect(() => {
    setOpen(isActive);
  }, [isActive]);

  const panelId = `fhint-nav-${item.to.replace(/\W+/g, "")}`;

  // Jumping to a section is a navigation, so it moves focus there as well
  // as scrolling — otherwise a keyboard user is left where they started
  // and only sighted users actually arrive.
  //
  // A jump from another screen cannot act immediately: the destination has
  // to mount and load its data before the section exists, and how long that
  // takes is the network's business, not something to guess at with a
  // timeout. So the request is parked and an effect watches for the element
  // to appear. Waiting also settles a second race — the destination's
  // PageHeader moves focus to the page title on mount, and the section has
  // to win that, because the section is what was asked for.
  const goToSection = (id) => {
    if (isActive) {
      revealSection(id);
      return;
    }

    setPending(id);
    navigate(item.to);
  };

  useEffect(() => {
    if (!pending || !isActive) {
      return undefined;
    }

    let attempt = 0;

    // Always reveal from a task rather than straight from this effect. The
    // sidebar sits above the screen in the tree, so its effects run first,
    // and revealing inline would be immediately undone by the destination's
    // own PageHeader, which moves focus to the page title when it mounts.
    // A task runs after every effect in that commit, so the section wins —
    // and it should, because the section is what was asked for.
    const settle = () => {
      window.clearTimeout(attempt);
      attempt = window.setTimeout(() => {
        if (revealSection(pending)) {
          setPending(null);
        }
      }, 0);
    };

    settle();

    // Watch for the section being added rather than re-checking on a timer.
    // An observer fires on the DOM change itself, so it is neither slower
    // than it needs to be nor dependent on frames being painted —
    // `requestAnimationFrame` is throttled to a stop in a background tab,
    // which would leave a jump hanging until the tab was looked at again.
    const observer = new MutationObserver(settle);

    observer.observe(document.body, { childList: true, subtree: true });

    // If the screen has not produced the section in two seconds it is not
    // going to — a failed load, most likely — and quietly giving up beats
    // scrolling somewhere arbitrary later on.
    const deadline = window.setTimeout(() => setPending(null), 2000);

    return () => {
      observer.disconnect();
      window.clearTimeout(attempt);
      window.clearTimeout(deadline);
    };
  }, [pending, isActive]);

  return (
    // `m-0` on every row: WordPress gives each `li` in the admin a 6px
    // bottom margin, which leaves a strip of bare sidebar under the row's
    // background.
    <li className="fhint:m-0">
      <div className={cn(rowClasses(isActive), "fhint:p-0")}>
        <div className="fhint:flex fhint:items-center">
          <NavLink
            to={item.to}
            className="fhint:flex-1 fhint:py-[11px] fhint:pl-3.5 fhint:text-inherit fhint:no-underline"
          >
            {item.label()}
          </NavLink>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((value) => !value)}
            className="fhint:flex fhint:shrink-0 fhint:cursor-pointer fhint:items-center fhint:self-stretch fhint:px-3.5 fhint:text-sidebar-chevron"
          >
            {/* Label the control, not just the icon: "Business" alone does
                not say what the button does. */}
            <span className="fhint:sr-only">
              {open
                ? __("Collapse section list", "foundhint-local-seo")
                : __("Expand section list", "foundhint-local-seo")}
            </span>
            <ChevronDownIcon
              aria-hidden="true"
              className={cn(
                "fhint:size-[13px] fhint:transition-transform fhint:duration-150",
                open ? "" : "fhint:-rotate-90",
              )}
              strokeWidth={2.4}
            />
          </button>
        </div>
      </div>

      <ul
        id={panelId}
        hidden={!open}
        className="fhint:m-0 fhint:flex fhint:flex-col fhint:border-b fhint:border-b-sidebar-border fhint:p-0"
      >
        {item.children.map((child) => (
          <li key={child.id} className="fhint:m-0">
            <button
              type="button"
              onClick={() => goToSection(child.id)}
              className={SUB_ROW}
            >
              {child.label()}
            </button>
          </li>
        ))}
      </ul>
    </li>
  );
}

export function Sidebar({ counts }) {
  return (
    <nav
      aria-label={__("FoundHint", "foundhint-local-seo")}
      data-slot="sidebar-nav"
      className="fhint:flex fhint:w-full fhint:shrink-0 fhint:flex-col fhint:self-stretch fhint:border-b fhint:border-b-divider fhint:md:w-[236px] fhint:md:border-r fhint:md:border-b-0 fhint:md:border-r-divider fhint:bg-sidebar fhint:text-sidebar-foreground"
    >
      {/* 68px with its rule, the same as the bar at the top of every screen
          (`PageHeader`, `ProfileHeader`), so the two rules meet as one line. */}
      <div className="fhint:box-border fhint:flex fhint:h-[68px] fhint:flex-none fhint:items-center fhint:gap-2.5 fhint:border-b fhint:border-b-divider fhint:px-3.5">
        {/* Decorative: the wordmark beside it already names the product,
            so an alt text here would be read out twice. */}
        <img
          src={logoUrl}
          alt=""
          aria-hidden="true"
          width={36}
          height={36}
          className="fhint:size-9 fhint:shrink-0"
        />
        <span className="fhint:flex fhint:flex-col fhint:leading-[1.05]">
          <strong className="fhint:font-heading fhint:text-[15px] fhint:font-extrabold fhint:tracking-[-0.02em] fhint:uppercase">
            {__("FoundHint", "foundhint-local-seo")}
          </strong>
          <span className="fhint:text-[10.5px] fhint:font-semibold fhint:tracking-[0.12em] fhint:text-muted-foreground fhint:uppercase">
            {__("Local SEO", "foundhint-local-seo")}
          </span>
        </span>
      </div>

      <ul className="fhint:flex fhint:flex-1 fhint:flex-col fhint:overflow-auto fhint:pb-5">
        {NAV_ITEMS.map((item) =>
          item.children ? (
            <NavGroup key={item.to} item={item} />
          ) : (
            <li key={item.to} className="fhint:m-0">
              {item.href?.() ? (
                <a
                  href={item.href()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={rowClasses(false)}
                >
                  {item.label()}
                  <span className="fhint:sr-only">
                    {__("(opens in a new tab)", "foundhint-local-seo")}
                  </span>
                </a>
              ) : (
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => rowClasses(isActive)}
                >
                  {item.label()}
                </NavLink>
              )}
            </li>
          ),
        )}
      </ul>

      {/* What this site holds: locations, services and so on, at a glance. */}
      <div className="fhint:border-t fhint:border-t-divider fhint:px-3.5 fhint:py-3">
        <div className="fhint:text-[11px] fhint:font-bold fhint:tracking-[0.1em] fhint:text-muted-foreground fhint:uppercase">
          {__("This site", "foundhint-local-seo")}
        </div>
        <div className="fhint:mt-1 fhint:text-[12px] fhint:text-muted-strong">
          {counts}
        </div>
      </div>
    </nav>
  );
}

export default Sidebar;
