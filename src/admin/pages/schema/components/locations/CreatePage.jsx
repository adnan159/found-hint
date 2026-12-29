import { __, sprintf } from "@wordpress/i18n";
import { cn } from "cn";
import { muted, primaryAction } from "../styles";

/**
 * What creating a page for the branch does, and the button that does it.
 *
 * @param {Object}   props
 * @param {Object}   [props.page]   The page it has now.
 * @param {string}   props.path     The new page's path.
 * @param {boolean}  props.busy
 * @param {Function} props.onCreate
 */
export function CreatePage({ page, path, busy, onCreate }) {
  return (
    <div className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-3 fhint:border fhint:border-border fhint:bg-muted/50 fhint:px-3.5 fhint:py-3">
      <span className={cn(muted, "fhint:min-w-0 fhint:flex-[1_1_260px]")}>
        {page
          ? sprintf(
              /* translators: 1: new page path, 2: current page path. */
              __(
                "Publishes a new page at %1$s and moves this branch's schema there from %2$s.",
                "foundhint-local-seo",
              ),
              path,
              page.path,
            )
          : sprintf(
              /* translators: %s: new page path. */
              __(
                "Publishes a new page at %s. You can edit it in WordPress afterwards.",
                "foundhint-local-seo",
              ),
              path,
            )}
      </span>
      <button
        type="button"
        disabled={busy}
        onClick={onCreate}
        className={primaryAction}
      >
        {busy
          ? __("Creating…", "foundhint-local-seo")
          : __("Create and Publish Page", "foundhint-local-seo")}
      </button>
    </div>
  );
}

export default CreatePage;
