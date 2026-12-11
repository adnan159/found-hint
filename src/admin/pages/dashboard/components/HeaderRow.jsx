import { __, sprintf } from "@wordpress/i18n";
import { PlusIcon, RefreshCwIcon } from "lucide-react";
import { Link } from "react-router";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { relativeTime } from "@/lib/relativeTime";
import useNow from "../hooks/useNow";

/**
 * The line under the page heading: what the page is, when its figures were
 * read, whether Google is linked, **Refresh** and **Quick post**.
 *
 * Refresh reads the stored figures again; it does not contact Google.
 *
 * @param {Object}   props
 * @param {Object}   props.google     `GET /google` state.
 * @param {?number}  props.updatedAt  When the figures were read (ms).
 * @param {boolean}  props.isFetching A read is in progress.
 * @param {Function} props.onRefresh  Read again.
 */
export function HeaderRow({ google, updatedAt, isFetching, onRefresh }) {
  const now = useNow();
  const updated = updatedAt
    ? relativeTime(new Date(updatedAt).toISOString().slice(0, 19), now)
    : "";

  return (
    <div className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-3">
      <p className="fhint:m-0 fhint:min-w-0 fhint:flex-[1_1_280px] fhint:text-sm fhint:text-muted-strong">
        {__(
          "A snapshot of how this location is doing across FoundHint.",
          "foundhint-local-seo",
        )}
      </p>

      <GoogleStatus status={google?.status} />

      <span
        aria-live="polite"
        className="fhint:text-[12.5px] fhint:text-muted-strong"
      >
        {isFetching
          ? __("Updating…", "foundhint-local-seo")
          : updated
            ? sprintf(
                /* translators: %s: relative time, e.g. "2 minutes ago". */
                __("Updated %s", "foundhint-local-seo"),
                updated,
              )
            : ""}
      </span>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onRefresh}
        disabled={isFetching}
        className="fhint:rounded-full fhint:text-foreground!"
      >
        <RefreshCwIcon
          data-icon="inline-start"
          aria-hidden="true"
          className={cn(isFetching && "fhint:animate-spin")}
        />
        {__("Refresh", "foundhint-local-seo")}
      </Button>

      <Button
        size="sm"
        render={<Link to="/posts" />}
        className="fhint:rounded-full"
      >
        <PlusIcon data-icon="inline-start" aria-hidden="true" />
        {__("Quick post", "foundhint-local-seo")}
      </Button>
    </div>
  );
}

/**
 * Whether Google is linked, in words beside a dot — the colour never
 * carries it alone. Not linked links to the Google screen.
 */
function GoogleStatus({ status }) {
  const linked = status === "connected";
  const reconnect = status === "needs_reconnect";

  if (!linked && !reconnect) {
    return (
      <Link
        to="/google"
        className="fhint:inline-flex fhint:items-center fhint:gap-1.75 fhint:rounded-full fhint:bg-muted fhint:px-3 fhint:py-1.5 fhint:text-[12.5px] fhint:font-bold fhint:text-muted-strong! fhint:no-underline fhint:hover:underline"
      >
        <span
          aria-hidden="true"
          className="fhint:size-1.75 fhint:rounded-full fhint:bg-muted-foreground"
        />
        {__("Google not connected", "foundhint-local-seo")}
      </Link>
    );
  }

  return (
    <span
      className={cn(
        "fhint:inline-flex fhint:items-center fhint:gap-1.75 fhint:rounded-full fhint:px-3 fhint:py-1.5 fhint:text-[12.5px] fhint:font-bold",
        linked
          ? "fhint:bg-success-tint fhint:text-success"
          : "fhint:bg-notice fhint:text-link-accent",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "fhint:size-1.75 fhint:rounded-full",
          linked ? "fhint:bg-success" : "fhint:bg-link-accent",
        )}
      />
      {linked
        ? __("Google connected", "foundhint-local-seo")
        : __("Google needs reconnecting", "foundhint-local-seo")}
    </span>
  );
}

export default HeaderRow;
