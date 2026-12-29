import { __, sprintf } from "@wordpress/i18n";
import { TagIcon } from "lucide-react";
import { cn } from "cn";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { useGetSchemaTypesQuery } from "@/store/api/schemaManagerApi";
import EditorSection from "../services/editor/EditorSection";
import { BADGES, muted, pill } from "../styles";

/**
 * "Business subtype": a searchable list of local business types, each with
 * its friendly name and its Schema.org type, pre-matched from the Google
 * category.
 */
export function SubtypePicker({
  type,
  typeLabel,
  matchedFrom,
  locked,
  onPick,
}) {
  const { data: types = [] } = useGetSchemaTypesQuery(undefined, {
    skip: locked,
  });
  const options = types.filter((option) => option.type !== "Organization");
  const selected =
    options.find((option) => option.type === type) ??
    (type ? { type, label: typeLabel || type } : null);

  return (
    <EditorSection
      icon={TagIcon}
      title={__("Business subtype", "foundhint-local-seo")}
      aside={
        <span className={cn(pill, BADGES.required)}>
          {__("Required", "foundhint-local-seo")}
        </span>
      }
    >
      <div className="fhint:grid fhint:gap-1.5">
        {locked ? (
          <div className="fhint:flex fhint:items-center fhint:gap-2.5 fhint:border fhint:border-border fhint:bg-muted fhint:px-3 fhint:py-2.5 fhint:text-sm">
            <span className="fhint:min-w-0 fhint:flex-1">{typeLabel}</span>
            <code className="fhint:bg-notice fhint:px-1.5 fhint:py-px fhint:font-mono fhint:text-[12px] fhint:text-notice-foreground">
              {type}
            </code>
          </div>
        ) : (
          <Combobox
            items={options}
            value={selected}
            onValueChange={(item) => item && onPick(item.type)}
            itemToStringLabel={(item) => item?.label ?? ""}
            isItemEqualToValue={(a, b) => a?.type === b?.type}
          >
            <ComboboxInput
              aria-label={__("Business subtype", "foundhint-local-seo")}
              placeholder={__("Search business types", "foundhint-local-seo")}
              // The height and square corners of the fields below it.
              className="fhint:h-10.75 fhint:w-full fhint:rounded-none fhint:shadow-none"
            />
            <ComboboxContent>
              <ComboboxEmpty>
                {__(
                  "No match. Try a broader word, or pick Local business.",
                  "foundhint-local-seo",
                )}
              </ComboboxEmpty>
              <ComboboxList>
                {(item) => (
                  <ComboboxItem key={item.type} value={item}>
                    <span className="fhint:min-w-0 fhint:flex-1">
                      {item.label}
                    </span>
                    <code className="fhint:font-mono fhint:text-[12px] fhint:text-muted-foreground">
                      {item.type}
                    </code>
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        )}

        <span className={muted}>
          {matchedFrom
            ? sprintf(
                /* translators: %s: the Google category. */
                __(
                  "Matched from your Google category: %s. Not on the list? Pick the closest broader type.",
                  "foundhint-local-seo",
                ),
                matchedFrom,
              )
            : __(
                "Not on the list? Pick the closest broader type.",
                "foundhint-local-seo",
              )}
        </span>
      </div>
    </EditorSection>
  );
}

export default SubtypePicker;
