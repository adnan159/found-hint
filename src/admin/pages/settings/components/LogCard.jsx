import { useState } from "react";
import { __, _n, sprintf } from "@wordpress/i18n";
import { HistoryIcon } from "lucide-react";
import { cn } from "cn";
import ConfirmDialog from "@/components/ConfirmDialog";
import Panel from "@/components/Panel";
import { dialogButton } from "@/lib/panelStyles";
import { errorText, input } from "@/pages/profile/styles";
import SettingRow from "./SettingRow";

/** How long the log is kept, and emptying it now. */
export function LogCard({ settings }) {
  const { form, saved, days, set, daysError, system, purging, onPurge } =
    settings;
  const [asking, setAsking] = useState(false);
  const entries = system.log_entries ?? 0;

  return (
    <Panel
      id="settings-log"
      icon={HistoryIcon}
      title={__("Activity log", "foundhint-local-seo")}
      description={__(
        "FoundHint records what it does, so a problem can be traced later.",
        "foundhint-local-seo",
      )}
      bodyClassName="fhint:block fhint:p-0"
    >
      <SettingRow
        htmlFor="fhint-retention"
        title={__("Keep entries for", "foundhint-local-seo")}
        textId="fhint-retention-text"
        text={
          daysError ? (
            <span role="alert" className={errorText}>
              {daysError}
            </span>
          ) : (
            sprintf(
              /* translators: 1: fewest days, 2: most days. */
              __("Between %1$d and %2$d days.", "foundhint-local-seo"),
              days.min,
              days.max,
            )
          )
        }
      >
        <input
          id="fhint-retention"
          type="number"
          min={days.min}
          max={days.max}
          value={form.log_retention_days ?? ""}
          onChange={(event) => set("log_retention_days", event.target.value)}
          aria-invalid={daysError ? true : undefined}
          aria-describedby="fhint-retention-text"
          className={cn(input, "fhint:w-24")}
        />
        <span className="fhint:text-sm">
          {__("days", "foundhint-local-seo")}
        </span>
      </SettingRow>

      <SettingRow
        title={sprintf(
          /* translators: %d: number of entries currently stored. */
          _n(
            "%d entry stored",
            "%d entries stored",
            entries,
            "foundhint-local-seo",
          ),
          entries,
        )}
        text={sprintf(
          /* translators: %d: days, as saved. */
          _n(
            "An entry has expired once it is more than %d day old.",
            "An entry has expired once it is more than %d days old.",
            saved.log_retention_days,
            "foundhint-local-seo",
          ),
          saved.log_retention_days,
        )}
      >
        <button
          type="button"
          disabled={purging || !entries}
          onClick={() => onPurge("expired")}
          className={dialogButton}
        >
          {__("Remove Expired Entries", "foundhint-local-seo")}
        </button>
        <button
          type="button"
          disabled={purging || !entries}
          onClick={() => setAsking(true)}
          className={dialogButton}
        >
          {__("Clear the Log", "foundhint-local-seo")}
        </button>
      </SettingRow>

      <ConfirmDialog
        open={asking}
        onOpenChange={setAsking}
        title={__("Clear the activity log?", "foundhint-local-seo")}
        text={__(
          "Every entry is deleted and cannot be brought back. One new entry records that the log was cleared. Your business details and settings are not touched.",
          "foundhint-local-seo",
        )}
        keep={__("Keep the Log", "foundhint-local-seo")}
        confirm={
          purging
            ? __("Clearing…", "foundhint-local-seo")
            : __("Clear the Log", "foundhint-local-seo")
        }
        busy={purging}
        onConfirm={() => onPurge("all")}
      />
    </Panel>
  );
}

export default LogCard;
