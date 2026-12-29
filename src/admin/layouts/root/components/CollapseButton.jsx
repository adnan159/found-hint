import { __ } from "@wordpress/i18n";
import { PanelLeftCloseIcon, PanelLeftOpenIcon } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/**
 * Collapses the sidebar to its icons and back. Not shown below `md`, where
 * the sidebar is a full-width list above the screen.
 */
export function CollapseButton({ collapsed, onToggle }) {
  const label = collapsed
    ? __("Expand Sidebar", "foundhint-local-seo")
    : __("Collapse Sidebar", "foundhint-local-seo");
  const Icon = collapsed ? PanelLeftOpenIcon : PanelLeftCloseIcon;

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            aria-label={label}
            onClick={onToggle}
            className="fhint:hidden fhint:size-8 fhint:flex-none fhint:cursor-pointer fhint:items-center fhint:justify-center fhint:text-muted-strong fhint:outline-none fhint:hover:bg-muted fhint:hover:text-foreground fhint:focus-visible:ring-2 fhint:focus-visible:ring-ring fhint:md:flex"
          />
        }
      >
        <Icon aria-hidden="true" className="fhint:size-4.5" />
      </TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
}

export default CollapseButton;
