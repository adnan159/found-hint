import { __ } from "@wordpress/i18n";
import { CircleCheckIcon } from "lucide-react";
import { dialogButton } from "../styles";
import StatusBar from "./StatusBar";

/** Each switched tab, in the words of its on state. */
const COPY = {
  organization: {
    title: () => __("Organization schema is on", "foundhint-local-seo"),
    action: () => __("Turn Off Organization Schema", "foundhint-local-seo"),
  },
  localbusiness: {
    title: () => __("LocalBusiness schema is on", "foundhint-local-seo"),
    action: () => __("Turn Off LocalBusiness Schema", "foundhint-local-seo"),
  },
  locations: {
    title: () => __("Location schema is on", "foundhint-local-seo"),
    action: () => __("Turn Off Location Schema", "foundhint-local-seo"),
  },
  services: {
    title: () => __("Service schema is on", "foundhint-local-seo"),
    action: () => __("Turn Off Service Schema", "foundhint-local-seo"),
  },
  website: {
    title: () => __("Website structure is on", "foundhint-local-seo"),
    action: () => __("Turn Off Website Structure", "foundhint-local-seo"),
  },
};

/**
 * Above a switched-on tab's form: that it is on, and the button to turn it
 * off. The counterpart of `OffPanel`. The control lives in the open tab, not
 * in the tab bar, so opening a tab and taking it off the site are never the
 * same click target.
 *
 * @param {Object}   props
 * @param {string}   props.tab       The tab.
 * @param {boolean}  props.busy      The change is being saved.
 * @param {Function} props.onTurnOff Switch the tab off.
 */
export function OnBar({ tab, busy, onTurnOff }) {
  const copy = COPY[tab];

  if (!copy) {
    return null;
  }

  return (
    <StatusBar
      icon={CircleCheckIcon}
      iconClassName="fhint:text-success"
      title={<strong className="fhint:text-sm">{copy.title()}</strong>}
      action={
        <button
          type="button"
          onClick={onTurnOff}
          disabled={busy}
          className={dialogButton}
        >
          {copy.action()}
        </button>
      }
    >
      {__(
        "Turning it off keeps your details but adds nothing to your site.",
        "foundhint-local-seo",
      )}
    </StatusBar>
  );
}

export default OnBar;
