import { __ } from "@wordpress/i18n";
import { cn } from "cn";
import {
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { groupHead } from "../styles";
import { LIST_TITLE_ID } from "./LocationListHeader";
import LocationTableRow from "./LocationTableRow";

/**
 * Every Google profile: its role, page, whether it is published, and what to
 * check. The table is drawn here rather than with `Table`, whose own scroll
 * box cannot take the app's scrollbar (`fhint-scroll`).
 *
 * @param {Object}   props
 * @param {Object[]} props.rows
 * @param {Function} props.onEdit         Open a branch in the editor.
 * @param {Function} props.onOpenMain     Open 02.
 * @param {Function} props.onOpenSeparate Open a separate business.
 */
export function LocationTable({ rows, onEdit, onOpenMain, onOpenSeparate }) {
  const columns = [
    __("Location", "foundhint-local-seo"),
    __("Role", "foundhint-local-seo"),
    __("Assigned page", "foundhint-local-seo"),
    __("Output", "foundhint-local-seo"),
    __("Warnings", "foundhint-local-seo"),
    __("Actions", "foundhint-local-seo"),
  ];

  return (
    <div className="fhint-scroll fhint:overflow-x-auto">
      <table
        data-slot="table"
        aria-labelledby={LIST_TITLE_ID}
        className="fhint:w-full fhint:min-w-220 fhint:border-collapse fhint:text-sm"
      >
        <TableHeader>
          <TableRow className="fhint:border-b-border fhint:bg-muted/50">
            {columns.map((column, index) => (
              <TableHead
                key={column}
                scope="col"
                className={cn(
                  groupHead,
                  "fhint:px-3 fhint:first:pl-5.5 fhint:last:pr-5.5",
                  index === columns.length - 1 && "fhint:text-right",
                )}
              >
                {column}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <LocationTableRow
              key={`${row.role}-${row.id}`}
              row={row}
              onEdit={onEdit}
              onOpenMain={onOpenMain}
              onOpenSeparate={onOpenSeparate}
            />
          ))}
        </TableBody>
      </table>
    </div>
  );
}

export default LocationTable;
