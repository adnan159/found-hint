import { __, sprintf } from "@wordpress/i18n";
import { relativeTime } from "@/lib/relativeTime";

/**
 * Where the listing stands with Google, in a sentence — or nothing at all
 * while Google is not connected.
 */
export function googleSyncText(google) {
  // Nothing to report until Google is connected, so the line is left out.
  if (!google?.connected) {
    return "";
  }

  if (!google.mapped) {
    return __(
      "Google is connected, but no listing has been chosen for this location yet.",
      "foundhint-local-seo",
    );
  }

  const parts = [];

  // Whichever read was most recent: the listing itself, or its attributes
  // and photos. Both are "UTC, as stored", so they compare as text.
  const read = [google.synced_at, google.refreshed_at]
    .filter(Boolean)
    .sort()
    .pop();

  if (read) {
    parts.push(
      sprintf(
        /* translators: %s: a relative time, such as "2 hours ago". */
        __("Last read from Google %s.", "foundhint-local-seo"),
        relativeTime(read),
      ),
    );
  }

  if (google.pushed_at) {
    parts.push(
      sprintf(
        /* translators: %s: a relative time, such as "2 hours ago". */
        __("Last sent to Google %s.", "foundhint-local-seo"),
        relativeTime(google.pushed_at),
      ),
    );
  }

  return parts.length
    ? parts.join(" ")
    : __("Connected to your Google listing.", "foundhint-local-seo");
}
