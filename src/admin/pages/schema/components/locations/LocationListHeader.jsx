import { relativeTime } from "@/lib/relativeTime";
import { __, sprintf } from "@wordpress/i18n";
import { MapPinIcon } from "lucide-react";
import { rosterSummary } from "../../lib/locations";
import { dialogButton, muted, panelHeader, panelTitle } from "../styles";

export const LIST_TITLE_ID = "fhint-schema-locations-title";

/**
 * The Locations card's title bar, built like the Services one: the icon,
 * the title, what Google holds and when it was read, and the actions.
 *
 * @param {Object}        props
 * @param {Object}        props.roster
 * @param {string}        props.syncedAt   When Google was last read (UTC).
 * @param {boolean}       props.refreshing
 * @param {Function}      props.onRefresh
 * @param {Function|null} props.onSetup    Null with a single profile.
 */
export function LocationListHeader({
  roster,
  syncedAt,
  refreshing,
  onRefresh,
  onSetup,
}) {
  return (
    <div className={panelHeader}>
      <span
        aria-hidden="true"
        className="fhint:grid fhint:size-5.5 fhint:flex-none fhint:place-items-center fhint:text-muted-strong"
      >
        <MapPinIcon className="fhint:size-4" />
      </span>
      <span className="fhint:grid fhint:min-w-0 fhint:flex-[1_1_260px] fhint:gap-1">
        <h2 id={LIST_TITLE_ID} className={panelTitle}>
          {__("Locations", "foundhint-local-seo")}
        </h2>
        <span className={muted}>
          {rosterSummary(roster)}
          {" · "}
          {syncedAt
            ? sprintf(
                /* translators: %s: e.g. "2 days ago". */
                __("Synced from Google %s", "foundhint-local-seo"),
                relativeTime(syncedAt),
              )
            : __("Not synced from Google yet", "foundhint-local-seo")}
        </span>
      </span>
      <span className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-2">
        {onSetup ? (
          <button type="button" onClick={onSetup} className={dialogButton}>
            {__("Run Location Setup", "foundhint-local-seo")}
          </button>
        ) : null}
        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          className={dialogButton}
        >
          {refreshing
            ? __("Refreshing…", "foundhint-local-seo")
            : __("Refresh from Google", "foundhint-local-seo")}
        </button>
      </span>
    </div>
  );
}

export default LocationListHeader;
