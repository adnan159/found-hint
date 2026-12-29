import { __ } from "@wordpress/i18n";
import { cn } from "cn";
import logoUrl from "@/assets/foundhint-icon.png";
import CollapseButton from "./CollapseButton";

/**
 * The top of the sidebar: the logo, and the button that collapses it.
 *
 * 68px with its rule, the same as the bar at the top of every screen
 * (`ScreenTitleBar`), so the two rules meet as one line.
 * Collapsed there is room for one thing, and the button is the one needed.
 */
export function SidebarBrand({ collapsed, onToggle }) {
  return (
    <div
      className={cn(
        "fhint:box-border fhint:flex fhint:h-17 fhint:flex-none fhint:items-center fhint:gap-2.5 fhint:border-b fhint:border-b-divider fhint:px-3.5",
        collapsed && "fhint:md:justify-center fhint:md:px-0",
      )}
    >
      {/* Decorative: the wordmark beside it already names the product,
        so an alt text here would be read out twice. */}
      <img
        src={logoUrl}
        alt=""
        aria-hidden="true"
        width={36}
        height={36}
        className={cn(
          "fhint:size-9 fhint:shrink-0",
          collapsed && "fhint:md:hidden",
        )}
      />
      <span
        className={cn(
          "fhint:flex fhint:flex-1 fhint:flex-col fhint:leading-[1.05]",
          collapsed && "fhint:md:hidden",
        )}
      >
        <strong className="fhint:font-heading fhint:text-[15px] fhint:font-extrabold fhint:tracking-[-0.02em] fhint:uppercase">
          {__("FoundHint", "foundhint-local-seo")}
        </strong>
        <span className="fhint:text-[10.5px] fhint:font-semibold fhint:tracking-[0.12em] fhint:text-muted-foreground fhint:uppercase">
          {__("Local SEO", "foundhint-local-seo")}
        </span>
      </span>
      <CollapseButton collapsed={collapsed} onToggle={onToggle} />
    </div>
  );
}

export default SidebarBrand;
