import { __ } from "@wordpress/i18n";
import { cn } from "cn";
import { SERIES } from "../../lib/activity";

/**
 * A switch per line, at the right of the card's title as in the design: a
 * dot in the line's colour and its name. A line switched off turns grey,
 * and `aria-pressed` tells screen readers which are on.
 *
 * @param {Object}   props
 * @param {Object}   props.hidden   Series key => true when switched off.
 * @param {Function} props.onToggle `(key)`.
 */
export function SeriesToggles({ hidden, onToggle }) {
  return (
    <div
      role="group"
      aria-label={__("Lines shown", "foundhint-local-seo")}
      className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-1.5"
    >
      {SERIES.map((series) => {
        const on = !hidden[series.key];

        return (
          <button
            key={series.key}
            type="button"
            aria-pressed={on}
            onClick={() => onToggle(series.key)}
            className={cn(
              "fhint:inline-flex fhint:cursor-pointer fhint:items-center fhint:gap-1.5 fhint:rounded-full fhint:border fhint:bg-card fhint:px-2.75 fhint:py-1.25 fhint:text-[12.5px] fhint:font-bold",
              "fhint:focus-visible:outline-2 fhint:focus-visible:outline-offset-2 fhint:focus-visible:outline-ring",
              on
                ? "fhint:border-input fhint:text-foreground"
                : "fhint:border-border fhint:text-muted-foreground",
            )}
          >
            <span
              aria-hidden="true"
              className="fhint:size-2.25 fhint:rounded-full"
              style={{ background: on ? series.color : "var(--input)" }}
            />
            {series.short()}
          </button>
        );
      })}
    </div>
  );
}

export default SeriesToggles;
