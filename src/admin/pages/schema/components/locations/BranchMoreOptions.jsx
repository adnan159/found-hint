import { __, sprintf } from "@wordpress/i18n";
import { ChevronDownIcon, SlidersHorizontalIcon } from "lucide-react";
import { cn } from "cn";
import { focus } from "@/pages/profile/styles";
import PlacementCards from "../shared/PlacementCards";
import { label, muted, panel, panelTitle } from "../styles";
import BranchButtons from "./BranchButtons";
import BranchGroupFields from "./BranchGroupFields";
import BranchPrintSwitch from "./BranchPrintSwitch";
import PlacementWarnings from "./PlacementWarnings";

/**
 * What the design leaves out, kept folded away: switching the branch's
 * output, the branch buttons, its sister branches, and pages of its own
 * beyond its location page. Drawn like a service's Optional details.
 */
export function BranchMoreOptions({
  name,
  status,
  closed,
  missing,
  locked,
  branches,
  branchId,
  onBranch,
  parent,
  sisters,
  placement,
  postIds,
  set,
}) {
  return (
    <details
      open={locked || undefined}
      className={cn(panel, "fhint:group fhint:*:last:border-b-0")}
    >
      <summary
        className={cn(
          "fhint:flex fhint:cursor-pointer fhint:list-none fhint:flex-wrap fhint:items-center fhint:gap-3 fhint:px-5.5 fhint:py-4.5 fhint:text-foreground fhint:group-open:border-b-2 fhint:group-open:border-b-border fhint:marker:content-none",
          focus,
        )}
      >
        <span
          aria-hidden="true"
          className="fhint:grid fhint:size-5.5 fhint:flex-none fhint:place-items-center fhint:text-muted-strong"
        >
          <SlidersHorizontalIcon className="fhint:size-4" />
        </span>
        <strong className={panelTitle}>
          {__("More options", "foundhint-local-seo")}
        </strong>
        <span className={cn(muted, "fhint:flex-1")}>
          {__(
            "Output switch, other branches, extra pages",
            "foundhint-local-seo",
          )}
        </span>
        <ChevronDownIcon
          aria-hidden="true"
          className="fhint:size-4 fhint:transition-transform fhint:group-open:rotate-180"
        />
      </summary>

      <BranchPrintSwitch
        status={status}
        closed={closed}
        missing={missing}
        locked={locked}
        onChange={(next) => set({ status: next })}
      />

      <div className="fhint:grid fhint:gap-2 fhint:border-b fhint:border-b-border fhint:px-5 fhint:py-3.5">
        <span className={label}>{__("Branch", "foundhint-local-seo")}</span>
        <BranchButtons
          branches={branches}
          current={branchId}
          onPick={onBranch}
        />
      </div>

      <div className="fhint:border-b fhint:border-b-border fhint:px-5 fhint:py-3.5">
        <BranchGroupFields parent={parent} sisters={sisters} />
      </div>

      <PlacementCards
        title={sprintf(
          /* translators: %s: the branch name. */
          __("Add %s location schema to", "foundhint-local-seo"),
          name,
        )}
        name="fhint-location-placement"
        value={placement}
        postIds={postIds}
        locked={locked}
        homeWarning={false}
        onChange={(next) => set({ placement: next })}
        onPages={(ids) => set({ post_ids: ids })}
      />

      <PlacementWarnings
        placement={placement}
        postIds={postIds}
        branchCount={branches.length}
      />
    </details>
  );
}

export default BranchMoreOptions;
