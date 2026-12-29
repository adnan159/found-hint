import { __ } from "@wordpress/i18n";
import { CopyIcon, ServerIcon } from "lucide-react";
import { toast } from "sonner";
import Panel from "@/components/Panel";
import StatusDot from "@/components/StatusDot";
import { dialogButton } from "@/lib/panelStyles";
import { systemRows, systemText } from "../lib/system";

/** Versions and database state, to read or to paste into a support request. */
export function SystemCard({ system }) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(systemText(system));
      toast.success(__("System details copied.", "foundhint-local-seo"));
    } catch {
      toast.error(
        __("Could not copy. Select the text instead.", "foundhint-local-seo"),
      );
    }
  };

  return (
    <Panel
      id="settings-system"
      icon={ServerIcon}
      title={__("System", "foundhint-local-seo")}
      description={__(
        "Read-only. Safe to copy into a support request.",
        "foundhint-local-seo",
      )}
      actions={
        <button type="button" onClick={copy} className={dialogButton}>
          <CopyIcon aria-hidden="true" className="fhint:size-3.5" />
          {__("Copy Details", "foundhint-local-seo")}
        </button>
      }
      bodyClassName="fhint:block fhint:p-0"
    >
      {/* A 1px gap over the border colour draws the lines between cells. */}
      <dl className="fhint:m-0 fhint:grid fhint:gap-px fhint:bg-border fhint:sm:grid-cols-2 fhint:lg:grid-cols-3">
        {systemRows(system).map(([label, value, tone]) => (
          <div
            key={label}
            className="fhint:grid fhint:min-w-0 fhint:content-start fhint:gap-0.5 fhint:bg-card fhint:px-5.5 fhint:py-3.5 fhint:text-sm"
          >
            <dt className="fhint:text-muted-strong">{label}</dt>
            <dd className="fhint:m-0 fhint:font-bold fhint:break-words">
              {tone ? <StatusDot tone={tone}>{value}</StatusDot> : value || "—"}
            </dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}

export default SystemCard;
