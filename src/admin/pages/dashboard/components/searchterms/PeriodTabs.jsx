import { __ } from "@wordpress/i18n";
import { cn } from "cn";
import { PERIODS } from "../../lib/searchTerms";

/**
 * The design's segmented control: Last month, 60 days, 90 days, the chosen
 * one raised on a white pill. Same size as the activity `RangePicker`.
 *
 * @param {Object}   props
 * @param {string}   props.value    Selected period key.
 * @param {Function} props.onChange `(key)`.
 */
export function PeriodTabs({ value, onChange }) {
  return (
    <div
      role="group"
      aria-label={__("Search terms period", "foundhint-local-seo")}
      className="fhint:inline-flex fhint:max-w-full fhint:gap-0.5 fhint:rounded-full fhint:bg-muted fhint:p-0.75 fhint:sm:gap-1"
    >
      {PERIODS.map((period) => (
        <button
          key={period.key}
          type="button"
          aria-pressed={value === period.key}
          onClick={() => onChange(period.key)}
          className={cn(
            "fhint:cursor-pointer fhint:rounded-full fhint:border-0 fhint:h-7 fhint:px-3 fhint:py-0 fhint:text-[12.5px] fhint:leading-none fhint:font-bold fhint:whitespace-nowrap fhint:capitalize fhint:transition-colors",
            "fhint:focus-visible:outline-2 fhint:focus-visible:outline-offset-2 fhint:focus-visible:outline-ring",
            value === period.key
              ? "fhint:bg-card fhint:text-foreground fhint:shadow-sm"
              : "fhint:bg-transparent fhint:text-muted-strong fhint:hover:text-foreground",
          )}
        >
          {period.label()}
        </button>
      ))}
    </div>
  );
}

export default PeriodTabs;
