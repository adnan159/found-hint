import { __, sprintf } from "@wordpress/i18n";
import { cn } from "cn";

/**
 * Average rating, total reviews and how many still need a reply, in the
 * same boxes as Customer Activity's figures.
 *
 * @param {Object} props
 * @param {Object} props.reviews `{ average, count, unanswered }`.
 */
export function ReviewStats({ reviews }) {
  const stats = [
    {
      label: __("Average rating", "foundhint-local-seo"),
      value: reviews.count
        ? sprintf(
            /* translators: %s: average star rating, e.g. "4.6". */
            __("★ %s", "foundhint-local-seo"),
            Number(reviews.average).toFixed(1),
          )
        : "–",
      tone: "fhint:border-star/40 fhint:bg-star/10",
    },
    {
      label: __("Total reviews", "foundhint-local-seo"),
      value: String(reviews.count),
      tone: "fhint:border-border",
    },
    {
      label: __("Need a reply", "foundhint-local-seo"),
      value: String(reviews.unanswered),
      tone: reviews.unanswered
        ? "fhint:border-destructive/30 fhint:bg-destructive-tint fhint:text-destructive"
        : "fhint:border-border",
    },
  ];

  return (
    <div className="fhint:@container">
      <dl className="fhint:m-0 fhint:grid fhint:grid-cols-3 fhint:gap-2 fhint:@md:gap-5">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={cn("fhint:border fhint:p-3 fhint:@md:p-4", stat.tone)}
          >
            <dt className="fhint:text-[13px] fhint:leading-4 fhint:font-medium fhint:capitalize">
              {stat.label}
            </dt>
            <dd className="fhint:m-0 fhint:mt-1.5 fhint:text-[22px] fhint:leading-8 fhint:font-bold fhint:tracking-[-0.02em] fhint:tabular-nums fhint:@md:text-[30px]">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export default ReviewStats;
