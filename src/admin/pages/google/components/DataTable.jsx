import { cn } from "cn";
import {
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

/** A cell in `DataTable`; the first and last line up with the card's title. */
export const CELL =
  "fhint:px-3 fhint:py-3.5 fhint:align-top fhint:whitespace-normal fhint:first:pl-5.5 fhint:last:pr-5.5";

/**
 * A table across a whole card, drawn as the Schema screen's list of
 * locations: a tinted row of small capitals over the rows, scrolling
 * sideways when the card is narrow.
 *
 * @param {Object}   props
 * @param {string}   props.label   Read out as the table's name.
 * @param {string[]} props.columns
 * @param {*}        props.children The rows.
 */
export function DataTable({ label, columns, children }) {
  return (
    <div className="fhint-scroll fhint:overflow-x-auto">
      <table
        data-slot="table"
        aria-label={label}
        className="fhint:w-full fhint:min-w-190 fhint:border-collapse fhint:text-sm"
      >
        <TableHeader>
          <TableRow className="fhint:border-b-border fhint:bg-muted/50">
            {columns.map((column) => (
              <TableHead
                key={column}
                scope="col"
                className={cn(
                  "fhint:px-3 fhint:first:pl-5.5 fhint:last:pr-5.5",
                  "fhint:text-[11.5px] fhint:font-extrabold fhint:tracking-[0.08em] fhint:text-muted-strong fhint:uppercase",
                )}
              >
                {column}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>{children}</TableBody>
      </table>
    </div>
  );
}

export default DataTable;
