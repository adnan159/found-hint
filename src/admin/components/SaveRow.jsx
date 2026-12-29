import { __ } from "@wordpress/i18n";
import { cn } from "cn";
import { panel, primaryAction } from "@/lib/panelStyles";

/** Whether anything is unsaved, and Save. Drawn as Schema's save bar. */
export function SaveRow({ dirty, saving, label }) {
  return (
    <div
      className={cn(
        panel,
        "fhint:flex fhint:flex-wrap fhint:items-center fhint:justify-between fhint:gap-3 fhint:px-5.5 fhint:py-3.5",
      )}
    >
      <span
        role="status"
        className={cn(
          "fhint:text-sm",
          dirty ? "fhint:font-bold" : "fhint:text-muted-strong",
        )}
      >
        {dirty
          ? __("Unsaved changes", "foundhint-local-seo")
          : __("All changes saved", "foundhint-local-seo")}
      </span>
      <button
        type="submit"
        disabled={saving || !dirty}
        className={primaryAction}
      >
        {saving ? __("Saving…", "foundhint-local-seo") : label}
      </button>
    </div>
  );
}

export default SaveRow;
