import { useState } from "react";
import { __ } from "@wordpress/i18n";
import { CheckIcon } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { relativeTime } from "@/lib/relativeTime";
import Stars from "@/pages/reviews/components/Stars";
import { SHORT_REVIEW, initialsOf, reviewerName } from "../../lib/reviews";

/**
 * One recent review: who, the stars, when, the words (cut with **Read
 * more** past 120 characters), and either "Replied" or **Reply**.
 *
 * @param {Object}   props
 * @param {Object}   props.review  A review row.
 * @param {Function} props.onReply Open the reply dialog for it.
 */
export function LatestReview({ review, onReply }) {
  const [open, setOpen] = useState(false);
  const text = String(review.comment ?? "");
  const long = text.length > SHORT_REVIEW;
  const shown = long && !open ? `${text.slice(0, SHORT_REVIEW - 3)}…` : text;

  return (
    <li className="fhint:m-0 fhint:flex fhint:gap-2.5 fhint:border-b fhint:border-b-border fhint:py-3.5 fhint:first:pt-0 fhint:last:border-b-0 fhint:last:pb-0">
      <span
        aria-hidden="true"
        className="fhint:grid fhint:size-8 fhint:flex-none fhint:place-items-center fhint:rounded-full fhint:bg-foreground fhint:text-[12px] fhint:font-bold fhint:text-background"
      >
        {initialsOf(review)}
      </span>
      <div className="fhint:min-w-0 fhint:flex-1">
        <div className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-2">
          <strong className="fhint:text-[13.5px]">
            {reviewerName(review)}
          </strong>
          <Stars value={review.star_rating} />
          <span className="fhint:ml-auto fhint:text-[12px] fhint:text-muted-strong">
            {relativeTime(review.reviewed_at)}
          </span>
        </div>
        <p
          className={cn(
            "fhint:mt-1 fhint:mb-0 fhint:text-[13px] fhint:leading-normal",
            text
              ? "fhint:text-foreground-soft"
              : "fhint:text-muted-strong fhint:italic",
          )}
        >
          {text
            ? shown
            : __(
                "Left a star rating without a comment.",
                "foundhint-local-seo",
              )}
        </p>
        <div className="fhint:mt-1.25 fhint:flex fhint:items-center fhint:gap-2.5">
          {long ? (
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
              className="fhint:cursor-pointer fhint:border-0 fhint:bg-transparent fhint:p-0 fhint:text-[12px] fhint:font-bold fhint:text-muted-strong fhint:underline"
            >
              {open
                ? __("Show Less", "foundhint-local-seo")
                : __("Read More", "foundhint-local-seo")}
            </button>
          ) : null}
          {review.needs_reply ? (
            <Button
              type="button"
              onClick={() => onReply(review)}
              className="fhint:rounded-full fhint:px-3.5"
            >
              {__("Reply", "foundhint-local-seo")}
            </Button>
          ) : (
            <span className="fhint:inline-flex fhint:items-center fhint:gap-1 fhint:rounded-full fhint:bg-success-tint fhint:px-2.25 fhint:py-0.5 fhint:text-[11.5px] fhint:font-bold fhint:text-success">
              <CheckIcon aria-hidden="true" className="fhint:size-3" />
              {__("Replied", "foundhint-local-seo")}
            </span>
          )}
        </div>
      </div>
    </li>
  );
}

export default LatestReview;
