import { __, sprintf } from "@wordpress/i18n";
import { relativeTime } from "@/lib/relativeTime";
import useNow from "../hooks/useNow";

/**
 * When the figures were read, as quiet text beside the page's name. The live
 * region stays mounted while empty, so its first text is announced.
 *
 * @param {Object}  props
 * @param {?number} props.updatedAt  When the figures were read (ms).
 * @param {boolean} props.isRefreshing Refresh was pressed and is running.
 */
export function LastUpdated({ updatedAt, isRefreshing }) {
  const now = useNow();

  return (
    <span
      aria-live="polite"
      className="fhint:ml-1 fhint:text-[13px] fhint:leading-none fhint:whitespace-nowrap fhint:text-muted-strong"
    >
      {updatedText(updatedAt, isRefreshing, now)}
    </span>
  );
}

function updatedText(updatedAt, isRefreshing, now) {
  if (isRefreshing) {
    return __("Updating…", "foundhint-local-seo");
  }

  if (!updatedAt) {
    return "";
  }

  if (now - updatedAt < 60000) {
    return __("Updated just now", "foundhint-local-seo");
  }

  return sprintf(
    /* translators: %s: relative time, e.g. "2 minutes ago". */
    __("Updated %s", "foundhint-local-seo"),
    relativeTime(new Date(updatedAt).toISOString().slice(0, 19), now),
  );
}

export default LastUpdated;
