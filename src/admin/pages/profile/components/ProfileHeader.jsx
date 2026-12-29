import { __ } from "@wordpress/i18n";
import { LinkIcon, SendIcon } from "lucide-react";
import { Link } from "react-router";
import GoogleStatus from "@/components/GoogleStatus";
import ScreenTitleBar, { SyncButton } from "@/components/ScreenTitleBar";
import { pillLink, primaryPill } from "@/components/location-bar/styles";

/**
 * The page's title bar: whether Google is connected, and the buttons that
 * read the listing from Google and send the saved profile to it — or, before
 * that is possible, the way to connect.
 *
 * `meta` is absent while the profile loads; the title is drawn regardless.
 */
export function ProfileHeader({
  meta,
  onPublish,
  publishDisabled,
  publishHint,
  onRefresh,
  isRefreshing,
  refreshDisabled,
}) {
  const google = meta?.google ?? {};

  return (
    <ScreenTitleBar
      title={__("Business Profile", "foundhint-local-seo")}
      hint={__(
        "Your business name, address, hours, links, attributes, services and photos, all in one place. FoundHint uses these details for your Google profile and your audit.",
        "foundhint-local-seo",
      )}
      ready={Boolean(meta)}
      actions={
        meta ? (
          <>
            <GoogleStatus
              status={
                google.mapped
                  ? "connected"
                  : google.connected
                    ? "no_listing"
                    : "none"
              }
            />
            {google.mapped && onRefresh ? (
              <SyncButton
                onClick={onRefresh}
                syncing={isRefreshing}
                disabled={refreshDisabled}
                label={__("Refresh from Google", "foundhint-local-seo")}
                busyLabel={__("Reading Google…", "foundhint-local-seo")}
                title={__(
                  "Reads your attributes and photos from Google. Nothing on Google is changed.",
                  "foundhint-local-seo",
                )}
              />
            ) : null}
            {google.mapped ? (
              <button
                type="button"
                onClick={onPublish}
                disabled={publishDisabled}
                title={publishHint}
                className={primaryPill}
              >
                <SendIcon aria-hidden="true" className="fhint:size-3.5" />
                {__("Send to Google", "foundhint-local-seo")}
              </button>
            ) : (
              <Link to="/google" className={pillLink}>
                <LinkIcon aria-hidden="true" className="fhint:size-3.5" />
                {google.connected
                  ? __("Choose a Listing", "foundhint-local-seo")
                  : __("Connect Google", "foundhint-local-seo")}
              </Link>
            )}
          </>
        ) : null
      }
    />
  );
}

export default ProfileHeader;
