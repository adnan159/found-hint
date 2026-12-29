import { relativeTime } from "@/lib/relativeTime";
import { __, sprintf } from "@wordpress/i18n";
import StatusDot from "../shared/StatusDot";
import { dialogButton } from "../styles";

/**
 * Whether the schema is really on the home page, as last checked, and the
 * button that checks again.
 *
 * @param {Object}   props
 * @param {Object}   [props.result] The last check, if there was one.
 * @param {boolean}  props.checking
 * @param {Function} props.onCheck
 */
export function LiveCheck({ result, checking, onCheck }) {
  return (
    <>
      <div
        aria-live="polite"
        className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-2 fhint:border fhint:border-border fhint:bg-muted/50 fhint:px-3.5 fhint:py-3"
      >
        <span className="fhint:min-w-0 fhint:flex-1">
          <StatusDot tone={!result ? "quiet" : result.ok ? "ok" : "warn"}>
            <span>
              {!result
                ? __("Not checked yet.", "foundhint-local-seo")
                : !result.reachable
                  ? __(
                      "Couldn't reach your site from the server to check it.",
                      "foundhint-local-seo",
                    )
                  : result.ok
                    ? sprintf(
                        /* translators: %s: e.g. "5 minutes ago". */
                        __(
                          "Live on your site. Last checked %s.",
                          "foundhint-local-seo",
                        ),
                        relativeTime(result.checked_at),
                      )
                    : sprintf(
                        /* translators: %s: e.g. "5 minutes ago". */
                        __("Checked %s.", "foundhint-local-seo"),
                        relativeTime(result.checked_at),
                      )}
            </span>
          </StatusDot>
        </span>
        <button
          type="button"
          onClick={onCheck}
          disabled={checking}
          className={dialogButton}
        >
          {checking
            ? __("Checking…", "foundhint-local-seo")
            : __("Check My Site", "foundhint-local-seo")}
        </button>
      </div>
      {result?.reachable && result.missing?.length ? (
        <span className="fhint:text-sm fhint:font-semibold fhint:text-warning-foreground">
          {sprintf(
            /* translators: %s: schema types. */
            __(
              "Not on your home page yet: %s. A page cache may be serving an old copy — clear it and check again.",
              "foundhint-local-seo",
            ),
            result.missing.join(", "),
          )}
        </span>
      ) : null}
      {result?.reachable && result.duplicates?.length ? (
        <span className="fhint:text-sm fhint:font-semibold fhint:text-warning-foreground">
          {sprintf(
            /* translators: %s: schema types. */
            __(
              "Another plugin also prints %s on your home page.",
              "foundhint-local-seo",
            ),
            result.duplicates.join(", "),
          )}
        </span>
      ) : null}
    </>
  );
}

export default LiveCheck;
