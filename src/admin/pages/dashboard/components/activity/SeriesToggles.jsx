import { __ } from "@wordpress/i18n";
import { CheckIcon } from "lucide-react";
import { cn } from "cn";
import { SERIES } from "../../lib/activity";

/**
 * Which lines the chart shows, above it: one chip a line, any number on. A
 * tick in the line's colour means on, an empty ring means off, so it reads
 * as pick-any beside the range picker's pick-one. `aria-pressed` tells
 * screen readers which are on.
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
      className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-2"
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
              "fhint:inline-flex fhint:h-8.5 fhint:cursor-pointer fhint:items-center fhint:gap-2 fhint:rounded-full fhint:border fhint:py-0 fhint:pr-3.5 fhint:pl-2 fhint:text-[12.5px] fhint:leading-none fhint:font-bold fhint:whitespace-nowrap fhint:capitalize fhint:transition-colors",
              "fhint:focus-visible:outline-2 fhint:focus-visible:outline-offset-2 fhint:focus-visible:outline-ring",
              on
                ? "fhint:border-input fhint:bg-card fhint:text-foreground fhint:hover:bg-muted"
                : "fhint:border-transparent fhint:bg-muted fhint:text-muted-strong fhint:hover:text-foreground",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "fhint:grid fhint:size-4.5 fhint:shrink-0 fhint:place-items-center fhint:rounded-full",
                on
                  ? "fhint:text-white"
                  : "fhint:border-2 fhint:border-muted-foreground/40 fhint:bg-card",
              )}
              style={on ? { background: series.color } : undefined}
            >
              {on ? (
                <CheckIcon className="fhint:size-3" strokeWidth={3} />
              ) : null}
            </span>
            {series.short()}
          </button>
        );
      })}
    </div>
  );
}

export default SeriesToggles;
