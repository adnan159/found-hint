import { __ } from "@wordpress/i18n";
import { SearchCheckIcon } from "lucide-react";
import Panel from "@/components/Panel";
import { primaryAction } from "@/lib/panelStyles";
import { help } from "@/pages/profile/styles";

/**
 * Before the first audit: what it does, and the button that runs it.
 *
 * @param {Object}   props
 * @param {boolean}  props.running
 * @param {Function} props.onRun
 */
export function NoAudit({ running, onRun }) {
  return (
    <Panel
      icon={SearchCheckIcon}
      title={__("No audit yet", "foundhint-local-seo")}
      bodyClassName="fhint:justify-items-start fhint:gap-4"
    >
      <p className={`${help} fhint:m-0 fhint:max-w-[70ch]`}>
        {__(
          "The audit checks your business details, location, hours, website and Google profile, gives you a score out of 100, and lists what to fix first.",
          "foundhint-local-seo",
        )}
      </p>
      <button
        type="button"
        onClick={onRun}
        disabled={running}
        className={primaryAction}
      >
        {running
          ? __("Running…", "foundhint-local-seo")
          : __("Run Your First Audit", "foundhint-local-seo")}
      </button>
    </Panel>
  );
}

export default NoAudit;
