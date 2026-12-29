import { __ } from "@wordpress/i18n";
import { Switch } from "@/components/ui/switch";
import { help, label } from "../../styles";

/**
 * Whether the service is shown on Google. Off hides it without deleting it.
 */
export function ShownSwitch({ id, shown, onToggle }) {
  return (
    <div className="fhint:flex fhint:items-center fhint:gap-4 fhint:border-t fhint:border-t-border fhint:pt-4">
      <div className="fhint:grid fhint:min-w-0 fhint:flex-1 fhint:gap-0.5">
        <span id={`${id}-shown`} className={label}>
          {__("Show on Google", "foundhint-local-seo")}
        </span>
        <span id={`${id}-shown-hint`} className={help}>
          {__(
            "Turn this off to hide the service for now without deleting it.",
            "foundhint-local-seo",
          )}
        </span>
      </div>
      <Switch
        checked={shown}
        onCheckedChange={onToggle}
        aria-labelledby={`${id}-shown`}
        aria-describedby={`${id}-shown-hint`}
      />
    </div>
  );
}

export default ShownSwitch;
