import { __ } from "@wordpress/i18n";
import { cn } from "cn";
import { changeCell, timesShown } from "../../lib/searchTerms";

const TONES = {
  up: "fhint:text-success",
  down: "fhint:text-destructive",
  new: "fhint:text-[#2A5D8F]",
  none: "fhint:text-muted-strong",
};

const head =
  "fhint:border-b fhint:border-b-border fhint:pt-0 fhint:pb-2.5 fhint:text-[13px] fhint:font-medium fhint:text-muted-strong fhint:capitalize";

/**
 * The terms: what was searched, how often the profile was shown for it, and
 * the change against the period before. Each change has words for screen
 * readers; the arrow and colour only echo them.
 *
 * @param {Object}   props
 * @param {Object[]} props.rows `{ term, value, threshold, change, new }`.
 */
export function TermsTable({ rows }) {
  return (
    <table className="fhint:w-full fhint:border-collapse fhint:text-[13.5px]">
      <thead>
        <tr>
          <th scope="col" className={cn(head, "fhint:text-left")}>
            {__("Search term", "foundhint-local-seo")}
          </th>
          <th scope="col" className={cn(head, "fhint:text-right")}>
            {__("Times shown", "foundhint-local-seo")}
          </th>
          <th scope="col" className={cn(head, "fhint:w-20 fhint:text-right")}>
            {__("Change", "foundhint-local-seo")}
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => {
          const change = changeCell(row);

          return (
            <tr
              key={row.term}
              className="fhint:border-b fhint:border-b-border fhint:last:border-b-0 fhint:last:[&>td]:pb-0"
            >
              <td className="fhint:py-2.25 fhint:pr-3 fhint:break-words">
                {row.term}
              </td>
              <td className="fhint:py-2.25 fhint:text-right fhint:font-bold fhint:whitespace-nowrap">
                {timesShown(row)}
              </td>
              <td className="fhint:py-2.25 fhint:text-right">
                <span
                  aria-hidden="true"
                  className={cn(
                    "fhint:text-[12px] fhint:font-bold",
                    TONES[change.tone],
                  )}
                >
                  {change.text}
                </span>
                <span className="fhint:sr-only">{change.label}</span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export default TermsTable;
