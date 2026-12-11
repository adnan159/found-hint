import { __ } from "@wordpress/i18n";
import { AlertTriangleIcon, InfoIcon } from "lucide-react";
import { toast } from "sonner";
import RequestError from "@/components/RequestError";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MODE_HINTS, MODE_LABELS } from "../../lib/modes";
import PanelHeading from "../shared/PanelHeading";
import { panel } from "../styles";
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
        title={__("Who publishes it", "foundhint-local-seo")}
        description={__(
          "Two descriptions of the same business on one page is worse than one — search engines pick one and ignore the other.",
          "foundhint-local-seo",
        )}
      />
      <div className="fhint:grid fhint:gap-5 fhint:px-5.5 fhint:py-5">
        <RequestError error={error} />
        <Field>
          <FieldLabel htmlFor="schema-mode">
            {__("Publishing", "foundhint-local-seo")}
          </FieldLabel>
          <Select
            value={mode}
            onValueChange={onModeChange}
            disabled={!data || isSaving}
          >
            <SelectTrigger id="schema-mode">
              {/* Base UI's Value renders the raw value unless given a
                function. Every other select here happens to use values
                that read as labels, so this is the first place it shows. */}
              <SelectValue>
                {(value) => (MODE_LABELS[value] ? MODE_LABELS[value]() : value)}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {(ownership.modes ?? Object.keys(MODE_LABELS)).map((value) => (
                <SelectItem key={value} value={value}>
                  {MODE_LABELS[value] ? MODE_LABELS[value]() : value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldDescription>
            {MODE_HINTS[mode] ? MODE_HINTS[mode]() : ""}
          </FieldDescription>
        </Field>

        {ownership.detected?.length ? (
          <div className="fhint:flex fhint:flex-col fhint:gap-2">
            <span className="fhint:text-[11px] fhint:font-extrabold fhint:tracking-[0.1em] fhint:text-muted-foreground fhint:uppercase">
              {__("Also installed", "foundhint-local-seo")}
            </span>
            {ownership.detected.map((plugin) => (
              <div
                key={plugin.id}
                className="fhint:flex fhint:items-start fhint:gap-2 fhint:text-sm"
              >
                {plugin.emits_local_business === true ? (
                  <AlertTriangleIcon
                    aria-hidden="true"
                    className="fhint:mt-0.5 fhint:size-4 fhint:shrink-0"
                  />
                ) : (
                  <InfoIcon
                    aria-hidden="true"
                    className="fhint:mt-0.5 fhint:size-4 fhint:shrink-0 fhint:text-muted-foreground"
                  />
                )}
                <span>
                  <span className="fhint:font-bold">{plugin.name}</span>{" "}
                  <span className="fhint:text-muted-strong">
                    {plugin.emits_local_business === true
                      ? __(
                          "— publishes local business markup of its own.",
                          "foundhint-local-seo",
                        )
                      : plugin.emits_local_business === false
                        ? __(
                            "— does not publish local business markup.",
                            "foundhint-local-seo",
                          )
                        : __(
                            "— may publish local business markup, depending on how it is set up. Check your page source if you are not sure.",
                            "foundhint-local-seo",
                          )}
                  </span>
                </span>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

export default SettingsTab;
