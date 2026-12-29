import { __ } from "@wordpress/i18n";
import { DatabaseIcon } from "lucide-react";
import Panel from "@/components/Panel";
import StatusDot from "@/components/StatusDot";
import { Switch } from "@/components/ui/switch";
import SettingRow from "./SettingRow";

/** What happens to the site's data when the plugin is deleted. */
export function DataCard({ settings }) {
  const { form, set } = settings;
  const on = Boolean(form.delete_data_on_uninstall);

  return (
    <Panel
      id="settings-data"
      icon={DatabaseIcon}
      title={__("Your data", "foundhint-local-seo")}
      description={__(
        "Nothing is deleted when you remove the plugin unless you ask for it here.",
        "foundhint-local-seo",
      )}
      bodyClassName="fhint:block fhint:p-0"
    >
      <SettingRow
        htmlFor="fhint-delete-data"
        title={__(
          "Delete everything when the plugin is removed",
          "foundhint-local-seo",
        )}
        textId="fhint-delete-data-text"
        text={
          on ? (
            <span className="fhint:font-semibold fhint:text-warning-foreground">
              {__(
                "Deleting the plugin will also delete your business details, locations and services. This cannot be undone.",
                "foundhint-local-seo",
              )}
            </span>
          ) : (
            __(
              "Off by default. Deleting the plugin to troubleshoot should not cost you your business details, locations and services.",
              "foundhint-local-seo",
            )
          )
        }
      >
        <StatusDot tone={on ? "warn" : "quiet"}>
          {on
            ? __("On", "foundhint-local-seo")
            : __("Off", "foundhint-local-seo")}
        </StatusDot>
        <Switch
          id="fhint-delete-data"
          checked={on}
          onCheckedChange={(next) => set("delete_data_on_uninstall", next)}
          aria-describedby="fhint-delete-data-text"
          className="fhint:ml-1"
        />
      </SettingRow>
    </Panel>
  );
}

export default DataCard;
