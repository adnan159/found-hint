import { __ } from "@wordpress/i18n";
import { Link } from "react-router";
import { cn } from "cn";

const STATES = {
  connected: {
    label: () => __("Google Connected", "foundhint-local-seo"),
    look: "fhint:bg-success-tint fhint:text-success",
  },
  needs_reconnect: {
    label: () => __("Google Needs Reconnecting", "foundhint-local-seo"),
    look: "fhint:bg-notice fhint:text-link-accent!",
  },
  none: {
    label: () => __("Google Not Connected", "foundhint-local-seo"),
    look: "fhint:bg-muted fhint:text-muted-strong!",
  },
};

/**
 * Whether Google is linked: Business Profile's status pill. The words carry
 * the state; the colour only echoes it. Not linked, or needing a reconnect,
 * links to the Google screen.
 *
 * @param {Object}  props
 * @param {?string} props.status `GET /google` status.
 */
export function GoogleStatus({ status }) {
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

  return status === "connected" ? (
    <span className={look}>{content}</span>
  ) : (
    <Link
      to="/google"
      className={cn(look, "fhint:no-underline fhint:hover:underline")}
    >
      {content}
    </Link>
  );
}

export default GoogleStatus;
