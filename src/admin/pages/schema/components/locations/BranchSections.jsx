import { __ } from "@wordpress/i18n";
import Hint from "@/components/Hint";
import { Counter } from "../shared/PanelHeading";
import BranchAlerts from "./BranchAlerts";
import BranchInheritSection from "./BranchInheritSection";
import BranchPageSection from "./BranchPageSection";
import BranchParentSection from "./BranchParentSection";
import BranchTypeSection from "./BranchTypeSection";
import EditorHead from "./EditorHead";

/**
 * The branch editor above its fields, a card each: the head (the way back,
 * its role and status, how many fields come from Google), what blocks or
 * needs a look, its page, schema type, parent, and what it inherits from the
 * brand.
 *
 * The page is saved at once (it is the branch's address on this site);
 * type, parent and inheritance go into the draft with the fields.
 *
 * @param {Object}   props
 * @param {Object}   props.state   The branch's state.
 * @param {Object}   props.row     Its row in the Locations list, if loaded.
 * @param {Object}   props.draft   The editor's draft.
 * @param {Function} props.set     Change the draft.
 * @param {boolean}  props.locked  No Premium.
 * @param {Function} props.onBack  Back to the list.
 * @param {Object}   props.usedBy  Post id → other branches using it.
 */
export function BranchSections({
  state,
  row,
  draft,
  set,
  locked,
  onBack,
  usedBy = {},
}) {
  const name = state.fields?.[0]?.value ?? "";
  const issues = row?.issues ?? state.issues ?? [];
  const editing = { state, draft, set, locked };

  return (
    <>
      <EditorHead
        titleId="fhint-schema-location-title"
        name={name}
        role={state.role}
        status={row?.status}
        hint={
          <Hint
            about={name}
            text={__(
              "Branch schema for this Google profile. It links to your brand with parentOrganization, so Google sees one business with several locations.",
              "foundhint-local-seo",
            )}
          />
        }
        aside={state.counter ? <Counter counter={state.counter} /> : null}
        onBack={onBack}
      />
      <BranchAlerts issues={issues} />
      <BranchPageSection
        state={state}
        shared={issues.some((issue) => issue.code === "page_shared")}
        locked={locked}
        usedBy={usedBy}
      />
      <BranchTypeSection {...editing} />
      {/* Another branch starts with its parent choices closed. */}
      <BranchParentSection key={state.id} {...editing} />
      <BranchInheritSection {...editing} />
    </>
  );
}

export default BranchSections;
