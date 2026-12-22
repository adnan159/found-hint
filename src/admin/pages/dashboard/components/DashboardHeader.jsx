import { __ } from "@wordpress/i18n";
import { PlusIcon, RefreshCwIcon } from "lucide-react";
import { Link } from "react-router";
import { cn } from "cn";
import ScreenTitleBar from "@/components/ScreenTitleBar";
import { pillButton } from "@/components/location-bar/styles";
import GoogleStatus from "./GoogleStatus";
import LastUpdated from "./LastUpdated";

/**
 * The dashboard's title bar, drawn like Business Profile's: the name, a hint
 * and when the figures were read, then the Google status, **Refresh** and
 * **Quick Post**, all as tall as the pills in the location bar above. While
 * loading it is the title alone.
 *
 * Refresh reads the stored figures again and, while Google is connected, asks
 * the server for Google's newest activity (at most once an hour per listing).
 *
 * @param {Object}   props
 * @param {boolean}  [props.isLoading]  The page is still loading.
 * @param {Object}   [props.google]     `GET /google` state.
 * @param {?number}  [props.updatedAt]  When the figures were read (ms).
 * @param {boolean}  [props.isRefreshing] Refresh was pressed and is running.
 * @param {Function} [props.onRefresh]  Read again.
 */
export function DashboardHeader({
  isLoading = false,
  google,
  updatedAt,
  isRefreshing,
  onRefresh,
}) {
  return (
    <ScreenTitleBar
      title={__("Dashboard", "foundhint-local-seo")}
      hint={__(
        "A snapshot of how this location is doing across FoundHint.",
        "foundhint-local-seo",
      )}
      ready={!isLoading}
      note={
        isLoading ? null : (
          <LastUpdated updatedAt={updatedAt} isRefreshing={isRefreshing} />
        )
      }
      actions={
        isLoading ? null : (
          <>
            <GoogleStatus status={google?.status} />
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              title={
                google?.status === "connected"
                  ? __(
                      "Reads your latest views, calls, direction requests and website clicks from Google, at most once an hour. Nothing on Google is changed.",
                      "foundhint-local-seo",
                    )
                  : __(
                      "Reloads the figures saved on your site.",
                      "foundhint-local-seo",
                    )
              }
              className={pillButton}
            >
              <RefreshCwIcon
                aria-hidden="true"
                className={cn(
                  "fhint:size-3.5",
                  isRefreshing && "fhint:animate-spin",
                )}
              />
              {__("Refresh", "foundhint-local-seo")}
            </button>
            <Link
              to="/posts"
              className={cn(
                pillButton,
                "fhint:border-primary fhint:bg-primary fhint:text-primary-foreground! fhint:hover:bg-primary/90",
              )}
            >
              <PlusIcon aria-hidden="true" className="fhint:size-3.5" />
              {__("Quick Post", "foundhint-local-seo")}
            </Link>
          </>
        )
      }
    />
  );
}

export default DashboardHeader;
