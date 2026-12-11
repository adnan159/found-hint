import { cn } from "cn";
import { RANGES, rangeLabel } from "../../lib/activity";

/**
 * The range buttons, as the design draws them: rounded pills, the chosen
 * one filled. The From / To dates for Custom are `CustomDates`.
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
      className="fhint:flex fhint:flex-wrap fhint:gap-1"
    >
      {ranges.map((range) => (
        <button
          key={range}
          type="button"
          aria-pressed={value === range}
          onClick={() => onChange(range)}
          className={cn(
            "fhint:cursor-pointer fhint:rounded-full fhint:border-0 fhint:px-2.75 fhint:py-1.25 fhint:text-[12.5px] fhint:font-bold",
            "fhint:focus-visible:outline-2 fhint:focus-visible:outline-offset-2 fhint:focus-visible:outline-ring",
            value === range
              ? "fhint:bg-foreground fhint:text-background"
              : "fhint:bg-transparent fhint:text-foreground-soft fhint:hover:bg-muted",
          )}
        >
          {rangeLabel(range)}
        </button>
      ))}
    </div>
  );
}

export default RangePicker;
