import { __, sprintf } from "@wordpress/i18n";
import { TagIcon } from "lucide-react";
import { useGetSchemaTypesQuery } from "@/store/api/schemaManagerApi";
import EditorSection from "../services/editor/EditorSection";
import { caption, muted, select } from "../styles";

/**
 * The branch's schema type: matched from its Google category, or chosen.
 *
 * @param {Object}   props
 * @param {Object}   props.state  The branch's state.
 * @param {Object}   props.draft
 * @param {Function} props.set    Change the draft.
 * @param {boolean}  props.locked
 */
export function BranchTypeSection({ state, draft, set, locked }) {
  const { data: types = [] } = useGetSchemaTypesQuery(undefined, {
    skip: locked,
  });
  const schemaType = draft.schema_type ?? state.schema_type ?? "";
  const typeInForce = schemaType || state.type;

  return (
    <EditorSection
      icon={TagIcon}
      title={__("Schema type", "foundhint-local-seo")}
    >
      <div className="fhint:grid fhint:gap-1.5">
        <select
          value={schemaType}
          disabled={locked}
          onChange={(event) => set({ schema_type: event.target.value })}
          aria-label={__("LocalBusiness subtype", "foundhint-local-seo")}
          className={select(locked ? "locked" : "open")}
        >
          <option value="">
            {sprintf(
              /* translators: %s: the type FoundHint picks. */
              __("Automatic (%s)", "foundhint-local-seo"),
              state.type,
            )}
          </option>
          {types
            .filter((option) => option.type !== "Organization")
            .map((option) => (
              <option key={option.type} value={option.type}>
                {`${option.label} · ${option.type}`}
              </option>
            ))}
        </select>
        <code className={caption}>{`LocalBusiness › ${typeInForce}`}</code>
      </div>
      <span className={muted}>
        {state.category
          ? sprintf(
              /* translators: %s: a Google category. */
              __(
                "Matched from this profile's Google category: %s. Organization isn't offered here, because a branch is a place customers visit.",
                "foundhint-local-seo",
              ),
              state.category,
            )
          : __(
              "Organization isn't offered here, because a branch is a place customers visit.",
              "foundhint-local-seo",
            )}
      </span>
    </EditorSection>
  );
}

export default BranchTypeSection;
