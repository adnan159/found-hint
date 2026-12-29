import { __ } from "@wordpress/i18n";
import { Link } from "react-router";
import { cn } from "cn";

const STATES = {
  connected: {
    label: () => __("Google Connected", "foundhint-local-seo"),
    look: "fhint:bg-success-tint fhint:text-success!",
  },
  needs_reconnect: {
    label: () => __("Google Needs Reconnecting", "foundhint-local-seo"),
    look: "fhint:bg-notice fhint:text-link-accent!",
  },
  no_listing: {
    label: () => __("No Google Listing Chosen", "foundhint-local-seo"),
    look: "fhint:bg-muted fhint:text-muted-strong!",
  },
  none: {
    label: () => __("Google Not Connected", "foundhint-local-seo"),
    look: "fhint:bg-muted fhint:text-muted-strong!",
  },
};

/**
 * Whether Google is linked, in a title bar. The words carry the state; the
 * colour only echoes it.
 *
 * @param {Object}  props
 * @param {?string} props.status A key of `STATES`; anything else is `none`.
 * @param {boolean} [props.link] While Google is not linked, or needs a
 *                               reconnect, link to the Google screen.
 */
export function GoogleStatus({ status, link = false }) {
  const state = STATES[status] ?? STATES.none;
  const look = cn(
    "fhint:inline-flex fhint:h-8.5 fhint:items-center fhint:gap-2 fhint:rounded-full fhint:px-4 fhint:text-sm fhint:leading-none fhint:font-bold fhint:whitespace-nowrap",
    state.look,
  );
  const content = (
    <>
      <span
        aria-hidden="true"
        className="fhint:size-2 fhint:rounded-full fhint:bg-current"
      />
      {state.label()}
    </>
  );

  return link && status !== "connected" ? (
    <Link
      to="/google"
      className={cn(look, "fhint:no-underline fhint:hover:underline")}
    >
      {content}
    </Link>
  ) : (
    <span className={look}>{content}</span>
  );
}

export default GoogleStatus;
