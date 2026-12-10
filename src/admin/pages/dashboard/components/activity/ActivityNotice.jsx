import { __ } from "@wordpress/i18n";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";

/**
 * What the activity cards say when there are no figures to show, and why.
 * Activity lives on Google, so without a listing or a connection the cards
 * explain it in words and point to the Google screen — never zeros or
 * sample data.
 *
 * @param {Object}    props
 * @param {Object}    props.report  The activity report (`state`, `message`).
 * @param {Function=} props.onRetry Read again, for an error.
 * @param {string=}   props.notConnected What "connect Google" would show here.
 * @param {string=}   props.errorTitle   The error's heading, naming what failed.
 */
export function ActivityNotice({ report, onRetry, notConnected, errorTitle }) {
  const state = report?.state;

  if (state === "error") {
    return (
      <div
        role="alert"
        className="fhint:grid fhint:gap-2 fhint:border fhint:border-border fhint:border-l-4 fhint:border-l-destructive fhint:bg-card fhint:px-4.5 fhint:py-4"
      >
        <strong className="fhint:text-sm">
          {errorTitle ||
            __("We couldn't load your Google activity", "foundhint-local-seo")}
        </strong>
        <span className="fhint:text-[13px] fhint:text-muted-strong">
          {report.message ||
            __(
              "Nothing was changed, and the rest of the page is fine. Try again in a moment.",
              "foundhint-local-seo",
            )}
        </span>
        {onRetry ? (
          <Button
            type="button"
            size="sm"
            onClick={onRetry}
            className="fhint:justify-self-start"
          >
            {__("Try again", "foundhint-local-seo")}
          </Button>
        ) : null}
      </div>
    );
  }

  const text =
    state === "empty"
      ? __(
          "Google has no activity for this listing yet. Figures appear here once customers start finding it.",
          "foundhint-local-seo",
        )
      : state === "not_connected"
        ? notConnected ||
          __(
            "Connect Google to see how customers find you: profile views, calls, direction requests and website clicks.",
            "foundhint-local-seo",
          )
        : __(
            "This comes from this location's Google Business Profile. Connect Google and link this location to its listing on the Google screen to see it here.",
            "foundhint-local-seo",
          );

  return (
    <div className="fhint:grid fhint:gap-3 fhint:border fhint:border-border fhint:bg-card fhint:px-4.5 fhint:py-4">
      <p className="fhint:m-0 fhint:text-[13.5px] fhint:text-muted-strong">
        {text}
      </p>
      {state !== "empty" ? (
        <Button
          variant="outline"
          size="sm"
          render={<Link to="/google" />}
          className="fhint:justify-self-start fhint:text-foreground!"
        >
          {__("Go to Google settings", "foundhint-local-seo")}
        </Button>
      ) : null}
    </div>
  );
}

export default ActivityNotice;
