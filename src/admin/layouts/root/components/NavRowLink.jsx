import { __ } from "@wordpress/i18n";
import { cn } from "cn";
import { NavLink } from "react-router";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ROW_LINK } from "../lib/navStyles";

/**
 * A top-level row's icon and name, as a link.
 *
 * Collapsed, the name is hidden from sight only: it still names the link for
 * a screen reader, and a tooltip shows it on hover and on keyboard focus.
 * Below `md` the sidebar is a full-width list and never collapses.
 */
export function NavRowLink({ item, collapsed }) {
  const Icon = item.icon;
  const href = item.href?.();

  return (
    <Tooltip disabled={!collapsed}>
      <TooltipTrigger
        render={
          href ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={ROW_LINK}
            />
          ) : (
            <NavLink to={item.to} end={item.end} className={ROW_LINK} />
          )
        }
      >
        <Icon aria-hidden="true" className="fhint:size-4.5 fhint:flex-none" />
        <span className={cn(collapsed && "fhint:md:sr-only")}>
          {item.label()}
        </span>
        {href ? (
          <span className="fhint:sr-only">
            {__("(opens in a new tab)", "foundhint-local-seo")}
          </span>
        ) : null}
      </TooltipTrigger>
      <TooltipContent side="right" className="fhint:max-md:hidden">
        {item.label()}
      </TooltipContent>
    </Tooltip>
  );
}

export default NavRowLink;
