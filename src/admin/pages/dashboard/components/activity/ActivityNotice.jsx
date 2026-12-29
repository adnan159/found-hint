import CardError from "../CardError";
import ActionButton from "@/components/ActionButton";
import { __ } from "@wordpress/i18n";
import { Link } from "react-router";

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
      <CardError
        title={
          errorTitle ||
          __("We couldn't load your Google activity", "foundhint-local-seo")
        }
        text={
          report.message ||
          __(
            "Nothing was changed, and the rest of the page is fine. Try again in a moment.",
            "foundhint-local-seo",
          )
        }
        onRetry={onRetry}
      />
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
    <div className="fhint:grid fhint:gap-3">
      <p className="fhint:m-0 fhint:text-sm fhint:text-muted-strong">{text}</p>
      {state !== "empty" ? (
        <ActionButton
          variant="outline"
          render={<Link to="/google" />}
          className="fhint:justify-self-start"
        >
          {__("Go to Google Settings", "foundhint-local-seo")}
        </ActionButton>
      ) : null}
    </div>
  );
}

export default ActivityNotice;
