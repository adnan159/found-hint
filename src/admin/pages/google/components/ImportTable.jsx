import { __ } from "@wordpress/i18n";
import { cn } from "cn";
import BrandCheckbox from "@/components/BrandCheckbox";
import { TableCell, TableRow } from "@/components/ui/table";
import { help, tag, tagTones } from "@/pages/profile/styles";
import { fieldLabel, scopeLabel } from "../lib/importLabels";
import DataTable, { CELL } from "./DataTable";

function Value({ children }) {
  return children ? (
    <span className="fhint:break-words">{children}</span>
  ) : (
    <span className="fhint:text-muted-strong">—</span>
  );
}

/**
 * Every detail side by side, here and on Google, each with a tick.
 *
 * @param {Object}   props
 * @param {Object[]} props.fields
 * @param {Object}   props.chosen   Ticked, by field key.
 * @param {Function} props.onChoose Receives a key and whether it is ticked.
 */
export function ImportTable({ fields, chosen, onChoose }) {
  return (
    <DataTable
      label={__("Import from Google", "foundhint-local-seo")}
      columns={[
        __("Import", "foundhint-local-seo"),
        __("Detail", "foundhint-local-seo"),
        __("In FoundHint", "foundhint-local-seo"),
        __("On Google", "foundhint-local-seo"),
      ]}
    >
      {fields.map((field) => {
        const id = `fhint-import-${field.key}`;

        return (
          <TableRow key={field.key} className="fhint:border-b-border">
            <TableCell className={cn(CELL, "fhint:w-20")}>
              <BrandCheckbox
                id={id}
                checked={Boolean(chosen[field.key])}
                disabled={!field.available}
                onCheckedChange={(on) => onChoose(field.key, Boolean(on))}
              />
            </TableCell>
            <TableCell className={cn(CELL, "fhint:w-[26%]")}>
              <span className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-2">
                <label
                  htmlFor={id}
                  className={cn(
                    "fhint:font-bold",
                    field.available && "fhint:cursor-pointer",
                  )}
                >
                  {fieldLabel(field.key)}
                </label>
                {field.differs ? (
                  <span className={cn(tag, tagTones.accent)}>
                    {__("Different here", "foundhint-local-seo")}
                  </span>
                ) : null}
              </span>
              <span className={help}>{scopeLabel(field.scope)}</span>
            </TableCell>
            <TableCell className={CELL}>
              <Value>{field.ours}</Value>
            </TableCell>
            <TableCell className={CELL}>
              {field.available ? (
                <Value>{field.theirs}</Value>
              ) : (
                <span className="fhint:text-muted-strong">
                  {__("Google has nothing here", "foundhint-local-seo")}
                </span>
              )}
            </TableCell>
          </TableRow>
        );
      })}
    </DataTable>
  );
}

export default ImportTable;
