import { __, _n, sprintf } from "@wordpress/i18n";
import { PlusIcon } from "lucide-react";
import { toast } from "sonner";
import { errorMessage } from "@/lib/errors";
import { useFoundLocationsMutation } from "@/store/api/schemaManagerApi";
import { runWithToast } from "../../lib/runWithToast";
import { dialogButton, primaryAction } from "../styles";

/**
 * Google profiles found since the last look: make them branches, or hide
 * the notice until another turns up.
 *
 * @param {Object}   props
 * @param {Object[]} props.profiles `[{ name, suggest }]`.
 */
export function FoundNotice({ profiles }) {
  const [found, foundState] = useFoundLocationsMutation();
  const foundNames = profiles.map((item) => item.name);
  const foundSeparate = profiles.some((item) => item.suggest === "separate");

  return (
    <div
      role="status"
      className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-3.5 fhint:border fhint:border-notice-border fhint:bg-card fhint:px-5 fhint:py-3.5 fhint:shadow-[inset_3px_0_0_var(--primary)]"
    >
      <span className="fhint:grid fhint:min-w-0 fhint:flex-[1_1_420px] fhint:gap-0.5">
        <strong className="fhint:text-sm">
          {sprintf(
            /* translators: %d: profiles found. */
            _n(
              "%d more Google profile found",
              "%d more Google profiles found",
              foundNames.length,
              "foundhint-local-seo",
            ),
            foundNames.length,
          )}
        </strong>
        <span className="fhint:text-sm fhint:leading-normal fhint:text-muted-strong">
          {foundSeparate
            ? sprintf(
                /* translators: %s: profile names. */
                __(
                  "%s. One has a website on another domain, so it may be a separate business — run location setup to choose, or generate branch schema for all of them.",
                  "foundhint-local-seo",
                ),
                foundNames.join(", "),
              )
            : sprintf(
                /* translators: %s: profile names. */
                __(
                  "%s. Same website as yours, so FoundHint suggests making them branches.",
                  "foundhint-local-seo",
                ),
                foundNames.join(" and "),
              )}
        </span>
      </span>
      <button
        type="button"
        disabled={foundState.isLoading}
        onClick={() =>
          runWithToast(
            found("dismiss").unwrap(),
            __(
              "Hidden. They'll show again when another profile is found.",
              "foundhint-local-seo",
            ),
          )
        }
        className={dialogButton}
      >
        {__("Not Now", "foundhint-local-seo")}
      </button>
      <button
        type="button"
        disabled={foundState.isLoading}
        onClick={async () => {
          try {
            const result = await found("generate").unwrap();

            toast.success(
              sprintf(
                /* translators: %d: branches generated. */
                _n(
                  "Branch schema generated for %d location. Give it a page to publish.",
                  "Branch schema generated for %d locations. Give each one a page to publish.",
                  result.generated,
                  "foundhint-local-seo",
                ),
                result.generated,
              ),
            );
          } catch (error) {
            toast.error(errorMessage(error));
          }
        }}
        className={primaryAction}
      >
        <PlusIcon aria-hidden="true" className="fhint:size-4" />
        {__("Generate Branch Schema", "foundhint-local-seo")}
      </button>
    </div>
  );
}

export default FoundNotice;
