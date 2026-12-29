import { useEffect, useRef } from "react";
import { __ } from "@wordpress/i18n";
import { cn } from "cn";
import { focus } from "@/pages/profile/styles";
import { SWITCHED, TABS } from "../../lib/tabs";

export { TABS, SWITCHED };

/**
 * The schema tabs, each with its number, title, a live one-line summary and
 * what it describes. The chosen one: an accent rule along its bottom.
 * The tab list lives in `lib/tabs`.
 *
 * A card only opens its tab. Whether the tab is on shows as a dot; turning
 * it on or off is done inside the tab (`OnBar`, `OffPanel`).
 *
 * @param {Object}   props
 * @param {string}   props.current   The open tab.
 * @param {Object}   props.summaries Summary text by tab.
 * @param {boolean}  props.dirty     The open tab has unsaved changes.
 * @param {Object}   props.enabled   On/off by tab; missing = unknown.
 * @param {Function} props.onPick    Open a tab.
 */
export function TabBar({ current, summaries, dirty, enabled = {}, onPick }) {
  const bar = useRef(null);

  // Keep the open tab in sight when the row scrolls.
  useEffect(() => {
    bar.current
      ?.querySelector("[data-current]")
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [current]);

  return (
    <nav
      aria-label={__("Schema sections", "foundhint-local-seo")}
      ref={bar}
      // One row, always: on a narrow screen the row scrolls sideways
      // instead of wrapping. A 1px gap over the border colour draws the
      // dividers; the scrollbar's track stays white over it.
      className="fhint-scroll fhint:[&::-webkit-scrollbar-track]:bg-card! fhint:grid fhint:snap-x fhint:auto-cols-[minmax(190px,1fr)] fhint:grid-flow-col fhint:gap-px fhint:overflow-x-auto fhint:overscroll-x-contain fhint:border fhint:border-border fhint:bg-border"
    >
      {TABS.map(([key, title, description], index) => {
        const on = key === current;
        const unsaved = dirty && on;
        const switched = SWITCHED.includes(key);
        const off = switched && enabled[key] === false;
        const live = switched && enabled[key] === true;

        return (
          <div
            key={key}
            data-current={on || undefined}
            className={cn(
              "fhint:relative fhint:flex fhint:min-w-0 fhint:snap-start fhint:transition-colors",
              // Every tab is white; the chosen one has an accent rule along
              // its bottom.
              "fhint:bg-card",
              on
                ? "fhint:shadow-[inset_0_-3px_0_var(--primary)]"
                : "fhint:hover:bg-muted/50",
            )}
          >
            <button
              type="button"
              aria-current={on ? "page" : undefined}
              onClick={() => onPick(key)}
              className={cn(
                "fhint:grid fhint:min-w-0 fhint:flex-1 fhint:cursor-pointer fhint:content-start fhint:gap-1 fhint:border-0 fhint:bg-transparent fhint:pt-4 fhint:px-4 fhint:pb-3.5 fhint:text-left fhint:text-foreground",
                focus,
              )}
            >
              {/* "01 Organization". */}
              <span className="fhint:flex fhint:min-w-0 fhint:items-center fhint:gap-2">
                <span
                  className={cn(
                    "fhint:text-sm fhint:leading-5 fhint:font-bold fhint:tabular-nums",
                    on ? "fhint:text-primary" : "fhint:text-muted-foreground",
                  )}
                >
                  {`0${index + 1}`}
                </span>
                <strong
                  className={cn(
                    "fhint:min-w-0 fhint:truncate fhint:text-sm fhint:leading-5",
                    off && "fhint:text-muted-strong",
                  )}
                >
                  {title()}
                </strong>
              </span>
              <span
                className={cn(
                  "fhint:flex fhint:items-baseline fhint:gap-1.5 fhint:text-[13px] fhint:text-muted-strong",
                  unsaved && "fhint:font-bold fhint:text-foreground",
                )}
              >
                {live || off ? (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "fhint:size-2 fhint:flex-none fhint:rounded-full fhint:border",
                      live
                        ? "fhint:border-success fhint:bg-success"
                        : "fhint:border-muted-foreground",
                    )}
                  />
                ) : null}
                {live ? (
                  <span className="fhint:sr-only">
                    {__("On", "foundhint-local-seo")}
                  </span>
                ) : null}
                {unsaved
                  ? __("Unsaved changes", "foundhint-local-seo")
                  : off
                    ? (summaries.offText?.[key] ??
                      __("Off · not printed", "foundhint-local-seo"))
                    : summaries[key]}
              </span>
              <span className="fhint:mt-1 fhint:border-t fhint:border-t-border fhint:pt-2 fhint:text-[12.5px] fhint:leading-snug fhint:text-muted-foreground">
                {description()}
              </span>
            </button>
          </div>
        );
      })}
    </nav>
  );
}

export default TabBar;
