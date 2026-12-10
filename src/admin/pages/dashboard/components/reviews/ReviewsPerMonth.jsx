import { __, _n, sprintf } from "@wordpress/i18n";
import { cn } from "cn";
import { monthLabel } from "../../lib/reviews";

/**
 * Reviews received in each of the last six months, as bars with the number
 * above and the month below. The current month is lighter and read out as
 * "so far". Each bar's number is visible, so no figure lives in the colour.
 *
 * @param {Object}   props
 * @param {Object[]} props.months `[{ month: 'YYYY-MM', count }]`, oldest first.
 */
export function ReviewsPerMonth({ months }) {
  const total = months.reduce((sum, item) => sum + item.count, 0);
  const max = Math.max(1, ...months.map((item) => item.count));

  return (
    <div className="fhint:border fhint:border-border fhint:px-3.5 fhint:py-3">
      <div className="fhint:mb-2 fhint:flex fhint:text-[12.5px]">
        <strong className="fhint:flex-1">
          {__("Reviews per month", "foundhint-local-seo")}
        </strong>
        <span className="fhint:text-muted-strong">
          {sprintf(
            /* translators: %d: number of reviews in the last six months. */
            _n(
              "%d in the last 6 months",
              "%d in the last 6 months",
              total,
              "foundhint-local-seo",
            ),
            total,
          )}
        </span>
      </div>

      <ol className="fhint:m-0 fhint:flex fhint:h-24 fhint:list-none fhint:items-end fhint:gap-2.5 fhint:p-0">
        {months.map((item, index) => {
          const current = index === months.length - 1;
          const label = monthLabel(item.month);

          return (
            <li
              key={item.month}
              className="fhint:flex fhint:h-full fhint:flex-1 fhint:flex-col fhint:items-center fhint:justify-end fhint:gap-1"
            >
              <span
                aria-hidden="true"
                className="fhint:text-[11px] fhint:font-bold"
              >
                {item.count}
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  "fhint:w-full fhint:max-w-8.5",
                  current ? "fhint:bg-star/35" : "fhint:bg-star",
                )}
                style={{ height: `${Math.max(3, (item.count / max) * 60)}%` }}
              />
              <span
                aria-hidden="true"
                className="fhint:text-[11px] fhint:text-muted-strong"
              >
                {label}
              </span>
              <span className="fhint:sr-only">
                {sprintf(
                  current
                    ? /* translators: 1: month name, 2: number of reviews. */
                      __("%1$s so far: %2$d reviews", "foundhint-local-seo")
                    : /* translators: 1: month name, 2: number of reviews. */
                      __("%1$s: %2$d reviews", "foundhint-local-seo"),
                  label,
                  item.count,
                )}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default ReviewsPerMonth;
