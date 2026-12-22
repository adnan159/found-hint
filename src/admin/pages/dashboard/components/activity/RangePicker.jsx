import { cn } from "cn";
import { RANGES, rangeLabel } from "../../lib/activity";

/**
 * The range buttons as one segmented control, like the search terms card's
 * `PeriodTabs`: a grey track, the chosen range raised on a white pill. The From / To dates for Custom are `CustomDates`.
 *
 * @param {Object}   props
 * @param {string}   props.label    What the group is, for screen readers.
 * @param {string}   props.value    Selected range.
 * @param {Function} props.onChange `(range)`.
 * @param {boolean=} props.custom   Offer Custom.
 */
export function RangePicker({ label, value, onChange, custom = false }) {
  const ranges = custom ? [...RANGES, "custom"] : RANGES;

  return (
    <div
      role="group"
      aria-label={label}
      className="fhint:inline-flex fhint:max-w-full fhint:flex-wrap fhint:gap-0.5 fhint:rounded-full fhint:bg-muted fhint:p-0.75 fhint:sm:gap-1"
    >
      {ranges.map((range) => (
        <button
          key={range}
          type="button"
          aria-pressed={value === range}
          onClick={() => onChange(range)}
          className={cn(
            "fhint:cursor-pointer fhint:rounded-full fhint:border-0 fhint:h-7 fhint:px-1.75 fhint:py-0 fhint:text-[12.5px] fhint:leading-none fhint:font-bold fhint:whitespace-nowrap fhint:transition-colors fhint:sm:px-3",
            "fhint:focus-visible:outline-2 fhint:focus-visible:outline-offset-2 fhint:focus-visible:outline-ring",
            value === range
              ? "fhint:bg-card fhint:text-foreground fhint:shadow-sm"
              : "fhint:bg-transparent fhint:text-muted-strong fhint:hover:text-foreground",
          )}
        >
          {rangeLabel(range)}
        </button>
      ))}
    </div>
  );
}

export default RangePicker;
