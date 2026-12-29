import ActionButton from "@/components/ActionButton";
import { __, _n, sprintf } from "@wordpress/i18n";
import { ClipboardCheckIcon, PencilIcon } from "lucide-react";
import { Link } from "react-router";
import Panel from "@/components/Panel";
import { Skeleton } from "@/components/ui/skeleton";
import CardError from "../CardError";
import { completenessBand } from "../../lib/completeness";
import Checklist from "./Checklist";
import CompletenessRing from "./CompletenessRing";
import MissingList from "./MissingList";

/**
 * How much of this location's profile is filled in
 * (`App\Dashboard\Completeness`): a ring, what is missing with **Fix**, and
 * the full checklist. Works without Google; "Recent posts" is only counted
 * when a Google listing is linked. Drawn by `Panel`, as Customer Activity.
 *
 * @param {Object}   props
 * @param {Object}   props.completeness `{ total, passed, percent, items }`.
 * @param {boolean}  props.isLoading    Still loading.
 * @param {boolean}  props.isError      Could not be read.
 * @param {Function} props.onRetry      Read again.
 */
export function CompletenessCard({
  completeness,
  isLoading,
  isError,
  onRetry,
}) {
  const items = completeness?.items ?? [];
  const missing = items.filter((item) => !item.passed);
  const percent = completeness?.percent ?? 0;
  const band = completenessBand(percent);

  return (
    <Panel
      icon={ClipboardCheckIcon}
      title={__("Profile completeness", "foundhint-local-seo")}
      actions={
        <ActionButton variant="outline" render={<Link to="/business" />}>
          <PencilIcon className="fhint:size-3.5" aria-hidden="true" />
          {__("Edit Profile", "foundhint-local-seo")}
        </ActionButton>
      }
    >
      {isLoading ? (
        <Skeleton className="fhint:h-72 fhint:w-full" />
      ) : isError ? (
        <CardError
          title={__(
            "We couldn't load your profile checklist",
            "foundhint-local-seo",
          )}
          text={__(
            "Nothing was changed. Try again in a moment.",
            "foundhint-local-seo",
          )}
          onRetry={onRetry}
        />
      ) : (
        <>
          <div className="fhint:flex fhint:items-center fhint:gap-4">
            <CompletenessRing percent={percent} tone={band.tone} />
            <div className="fhint:grid fhint:gap-0.5">
              <strong className="fhint:text-[15px]">{band.label}</strong>
              <span className="fhint:text-sm fhint:text-muted-strong">
                {missing.length
                  ? sprintf(
                      /* translators: %d: number of profile fields still empty. */
                      _n(
                        "%d item missing. Fill it in to help more customers find you.",
                        "%d items missing. Fill them in to help more customers find you.",
                        missing.length,
                        "foundhint-local-seo",
                      ),
                      missing.length,
                    )
                  : __(
                      "Everything on the checklist is filled in.",
                      "foundhint-local-seo",
                    )}
              </span>
            </div>
          </div>

          <MissingList items={missing} />
          <Checklist items={items} />
        </>
      )}
    </Panel>
  );
}

export default CompletenessCard;
