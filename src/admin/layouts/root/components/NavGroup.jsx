import { useEffect, useState } from "react";
import { __ } from "@wordpress/i18n";
import { ChevronDownIcon } from "lucide-react";
import { useLocation } from "react-router";
import { cn } from "cn";
import { useSectionJump } from "../hooks/useSectionJump";
import { rowClasses, SUB_ROW } from "../lib/navStyles";
import NavRowLink from "./NavRowLink";

/**
 * A top-level row whose children are sections of the screen it opens.
 *
 * The group expands on its own when its screen is the current one, so the
 * sections of the page you are looking at are always listed without a
 * second click, and collapses again when you leave. While the sidebar is
 * collapsed to icons the section list and its button are not shown.
 */
export function NavGroup({ item, collapsed }) {
  const { pathname } = useLocation();
  const isActive = pathname === item.to;
  const [open, setOpen] = useState(isActive);
  const goToSection = useSectionJump(item.to, isActive);

  useEffect(() => {
    setOpen(isActive);
  }, [isActive]);

  const panelId = `fhint-nav-${item.to.replace(/\W+/g, "")}`;

  return (
    // `m-0` on every row: WordPress gives each `li` in the admin a 6px
    // bottom margin, which leaves a strip of bare sidebar under the row's
    // background.
    <li className="fhint:m-0">
      <div className={rowClasses(isActive)}>
        <NavRowLink item={item} collapsed={collapsed} />
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
          className={cn(
            "fhint:flex fhint:shrink-0 fhint:cursor-pointer fhint:items-center fhint:self-stretch fhint:px-3.5 fhint:text-sidebar-chevron",
            collapsed && "fhint:md:hidden",
          )}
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
              "fhint:size-3.25 fhint:transition-transform fhint:duration-150",
              open ? "" : "fhint:-rotate-90",
            )}
            strokeWidth={2.4}
          />
        </button>
      </div>

      <ul
        id={panelId}
        hidden={!open}
        className={cn(
          "fhint:m-0 fhint:flex fhint:flex-col fhint:border-b fhint:border-b-sidebar-border fhint:p-0",
          collapsed && "fhint:md:hidden",
        )}
      >
        {item.children.map((child) => (
          <li key={child.id} className="fhint:m-0">
            <button
              type="button"
              onClick={() => goToSection(child.id)}
              className={SUB_ROW}
            >
              <child.icon
                aria-hidden="true"
                className="fhint:size-4 fhint:flex-none"
              />
              {child.label()}
            </button>
          </li>
        ))}
      </ul>
    </li>
  );
}

export default NavGroup;
