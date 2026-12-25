import { useState } from "react";
import { __ } from "@wordpress/i18n";
import { ArrowRightIcon, MessageSquareIcon } from "lucide-react";
import { Link } from "react-router";
import Panel from "@/components/Panel";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import ReplyDialog from "@/pages/reviews/components/ReplyDialog";
import CardError from "../CardError";
import { replyContext } from "../../lib/reviews";
import LatestReview from "./LatestReview";
import ReviewStats from "./ReviewStats";
import ReviewsPerMonth from "./ReviewsPerMonth";
import PillButton from "../PillButton";

/**
 * This location's Google reviews at a glance (`App\Dashboard\ReviewSummary`):
 * the figures, reviews per month and the latest five, with **Reply** using
 * the Reviews screen's own dialog — built-in reply text, no AI.
 *
 * Reviews live on the location's Google listing. With none linked the card
 * says so in words and points to the Google screen; it shows no zeros and
 * no sample reviews. Drawn by `Panel`, as Customer Activity.
 *
 * @param {Object}   props
 * @param {Object}   props.reviews   From `GET /dashboard`.
 * @param {boolean}  props.isLoading Still loading.
 * @param {boolean}  props.isError   Could not be read.
 * @param {Function} props.onRetry   Read again.
 */
export function ReviewsCard({ reviews, isLoading, isError, onRetry }) {
  const [replying, setReplying] = useState(null);
  const linked = Boolean(reviews?.linked);

  return (
    <Panel
      icon={MessageSquareIcon}
      title={__("Reviews", "foundhint-local-seo")}
      actions={
        linked ? (
          <PillButton render={<Link to="/reviews" />}>
            {__("All Reviews", "foundhint-local-seo")}
            <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
          </PillButton>
        ) : null
      }
    >
      {isLoading ? (
        <Skeleton className="fhint:h-96 fhint:w-full" />
      ) : isError ? (
        <CardError
          title={__("We couldn't load your reviews", "foundhint-local-seo")}
          text={__(
            "Nothing was changed. Try again in a moment.",
            "foundhint-local-seo",
          )}
          onRetry={onRetry}
        />
      ) : linked ? (
        <>
          <ReviewStats reviews={reviews} />
          <ReviewsPerMonth months={reviews.per_month ?? []} />
          {reviews.latest?.length ? (
            <ul className="fhint:m-0 fhint:grid fhint:list-none fhint:p-0">
              {reviews.latest.map((review) => (
                <LatestReview
                  key={review.review_id}
                  review={review}
                  onReply={setReplying}
                />
              ))}
            </ul>
          ) : (
            <p className="fhint:m-0 fhint:text-[13px] fhint:text-muted-strong">
              {__("No reviews on this listing yet.", "foundhint-local-seo")}
            </p>
          )}
        </>
      ) : (
        <NotLinked />
      )}

      {replying ? (
        <ReplyDialog
          review={replying}
          context={replyContext(reviews?.reply)}
          onClose={() => setReplying(null)}
        />
      ) : null}
    </Panel>
  );
}

function NotLinked() {
  return (
    <div className="fhint:grid fhint:gap-3">
      <p className="fhint:m-0 fhint:text-[13.5px] fhint:text-muted-strong">
        {__(
          "Reviews come from this location's Google Business Profile. Connect Google and link this location to see its reviews here and reply to them.",
          "foundhint-local-seo",
        )}
      </p>
      <Button
        variant="outline"
        size="sm"
        render={<Link to="/google" />}
        className="fhint:justify-self-start fhint:text-foreground!"
      >
        {__("Go to Google Settings", "foundhint-local-seo")}
      </Button>
    </div>
  );
}

export default ReviewsCard;
