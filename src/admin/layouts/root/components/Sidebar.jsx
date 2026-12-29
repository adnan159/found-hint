import { __ } from "@wordpress/i18n";
import { cn } from "cn";
import { useSidebarCollapsed } from "../hooks/useSidebarCollapsed";
import { NAV_ITEMS } from "../lib/navItems";
import NavGroup from "./NavGroup";
import NavItem from "./NavItem";
import SidebarBrand from "./SidebarBrand";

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
 * It collapses to a 52px strip of icons, and the choice is remembered. The
 * rows themselves are listed in `lib/navItems.js`.
 */
export function Sidebar({ counts }) {
  const [collapsed, toggleCollapsed] = useSidebarCollapsed();

  return (
    <nav
      aria-label={__("FoundHint", "foundhint-local-seo")}
      data-slot="sidebar-nav"
      className={cn(
        "fhint:flex fhint:w-full fhint:shrink-0 fhint:flex-col fhint:self-stretch fhint:border-b fhint:border-b-divider fhint:bg-sidebar fhint:text-sidebar-foreground fhint:md:border-r fhint:md:border-b-0 fhint:md:border-r-divider",
        collapsed ? "fhint:md:w-13" : "fhint:md:w-59",
      )}
    >
      <SidebarBrand collapsed={collapsed} onToggle={toggleCollapsed} />

      <ul className="fhint:relative fhint:flex fhint:flex-1 fhint:flex-col fhint:overflow-auto fhint:pb-5">
        {NAV_ITEMS.map((item) => {
          const Row = item.children ? NavGroup : NavItem;

          return <Row key={item.to} item={item} collapsed={collapsed} />;
        })}
      </ul>

      {/* What this site holds: locations, services and so on, at a glance. */}
      <div
        className={cn(
          "fhint:border-t fhint:border-t-divider fhint:px-3.5 fhint:py-3",
          collapsed && "fhint:md:hidden",
        )}
      >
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
