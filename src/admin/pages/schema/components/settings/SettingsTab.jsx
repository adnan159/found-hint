import { __ } from "@wordpress/i18n";
import { UserCheckIcon } from "lucide-react";
import { toast } from "sonner";
import RequestError from "@/components/RequestError";
import { MODE_HINTS, MODE_LABELS } from "../../lib/modes";
import PanelHeading from "../shared/PanelHeading";
import { label, muted, panel, select } from "../styles";
import DetectedPlugins from "./DetectedPlugins";
import {
  useGetSchemaOutputQuery,
  useSaveSchemaOutputMutation,
} from "@/store/api/schemaManagerApi";

/**
 * "Who publishes it": FoundHint or another SEO plugin (`mode`).
 */
export function SettingsTab() {
  const { data } = useGetSchemaOutputQuery();
  const [saveOutput, { isLoading: isSaving, error }] =
    useSaveSchemaOutputMutation();
  const ownership = data?.ownership ?? {};
  const mode = ownership.mode ?? "auto";

  const onModeChange = async (next) => {
    if (!next || next === mode) {
      return;
    }

    try {
      await saveOutput({ mode: next }).unwrap();
      toast.success(__("Saved.", "foundhint-local-seo"));
    } catch {
      // Shown inline.
    }
  };

  return (
    // The same panel and title bar as the rest of the Schema tabs.
    <section
      id="schema-owner"
      aria-labelledby="schema-owner-title"
      className={panel}
    >
      <PanelHeading
        id="schema-owner-title"
        icon={UserCheckIcon}
        title={__("Who publishes it", "foundhint-local-seo")}
        description={__(
          "Two descriptions of the same business on one page is worse than one — search engines pick one and ignore the other.",
          "foundhint-local-seo",
        )}
      />
      <div className="fhint:grid fhint:gap-4.5 fhint:p-5">
        <RequestError error={error} />
        <div className="fhint:grid fhint:gap-4.5 fhint:md:grid-cols-2">
          <div className="fhint:grid fhint:content-start fhint:gap-1.5">
            <label htmlFor="schema-mode" className={label}>
              {__("Publishing", "foundhint-local-seo")}
            </label>
            <select
              id="schema-mode"
              value={mode}
              disabled={!data || isSaving}
              onChange={(event) => onModeChange(event.target.value)}
              aria-describedby="schema-mode-hint"
              className={select("open")}
            >
              {(ownership.modes ?? Object.keys(MODE_LABELS)).map((value) => (
                <option key={value} value={value}>
                  {MODE_LABELS[value] ? MODE_LABELS[value]() : value}
                </option>
              ))}
            </select>
            <span id="schema-mode-hint" className={muted}>
              {MODE_HINTS[mode] ? MODE_HINTS[mode]() : ""}
            </span>
          </div>

          {ownership.detected?.length ? (
            <DetectedPlugins plugins={ownership.detected} />
          ) : null}
        </div>
      </div>
    </section>
  );
}

export default SettingsTab;
