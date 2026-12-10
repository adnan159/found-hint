import { __, sprintf } from "@wordpress/i18n";
import { cn } from "cn";

/**
 * Average rating, total reviews and how many still need a reply.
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
    <dl className="fhint:m-0 fhint:grid fhint:grid-cols-3 fhint:gap-2">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className={cn("fhint:border fhint:p-3", stat.tone)}
        >
          <dt className="fhint:text-[11.5px] fhint:font-bold">{stat.label}</dt>
          <dd className="fhint:m-0 fhint:text-[22px] fhint:font-bold">
            {stat.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default ReviewStats;
