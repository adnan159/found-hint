import { useId, useState } from "react";
import { __ } from "@wordpress/i18n";
import { Link2Icon } from "lucide-react";
import EditorSection from "../services/editor/EditorSection";
import { linkAction } from "../styles";
import OptionCard from "../shared/OptionCard";

/**
 * What the branch belongs to: the Organization, the main business, or
 * nothing.
 *
 * @param {Object}   props
 * @param {Object}   props.state  The branch's state.
 * @param {Object}   props.draft
 * @param {Function} props.set    Change the draft.
 * @param {boolean}  props.locked
 */
export function BranchParentSection({ state, draft, set, locked }) {
  const ids = useId();
  const [parentOpen, setParentOpen] = useState(false);
  const parent = draft.parent ?? state.parent;
  const parents = state.parents ?? {};
  const linked =
    parent === "organization"
      ? parents.organization
      : parent === "business"
        ? parents.business
        : null;

  return (
    <EditorSection
      icon={Link2Icon}
      title={__("Parent business", "foundhint-local-seo")}
    >
      <div className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-3 fhint:border fhint:border-border fhint:bg-muted/50 fhint:px-3.5 fhint:py-3">
        <span className="fhint:min-w-0 fhint:flex-[1_1_240px] fhint:text-sm">
          {linked ? (
            <>
              {__("Linked to", "foundhint-local-seo")}{" "}
              <strong>{linked.name}</strong> ·{" "}
              <code className="fhint:m-0 fhint:bg-transparent fhint:p-0 fhint:font-mono fhint:text-[12px] fhint:text-muted-strong">
                {parent === "organization" ? "#organization" : "#business"}
              </code>
            </>
          ) : (
            __("Not part of a group", "foundhint-local-seo")
          )}
        </span>
        {locked ? null : (
          <button
            type="button"
            aria-expanded={parentOpen}
            onClick={() => setParentOpen((open) => !open)}
            className={linkAction}
          >
            {parentOpen
              ? __("Done", "foundhint-local-seo")
              : __("Change", "foundhint-local-seo")}
          </button>
        )}
      </div>
      {linked && linked.enabled === false ? (
        <span className="fhint:text-sm fhint:font-semibold fhint:text-warning-foreground">
          {__(
            "That schema is switched off, so the branch isn't linked to it until you turn it on.",
            "foundhint-local-seo",
          )}
        </span>
      ) : null}
      {parentOpen ? (
        <div
          role="radiogroup"
          aria-label={__("Parent business", "foundhint-local-seo")}
          className="fhint:grid fhint:grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))] fhint:gap-2"
        >
          {[
            [
              "organization",
              parents.organization?.name,
              __("Organization from 01 · #organization", "foundhint-local-seo"),
            ],
            [
              "business",
              parents.business?.name,
              __("Main business from 02 · #business", "foundhint-local-seo"),
            ],
            [
              "none",
              __("Not part of a group", "foundhint-local-seo"),
              __(
                "A business of its own, with no parent.",
                "foundhint-local-seo",
              ),
            ],
          ].map(([key, text, body]) => (
            <OptionCard
              key={key}
              name={`${ids}-parent`}
              checked={parent === key}
              onPick={() => set({ parent: key })}
              title={text}
              body={body}
            />
          ))}
        </div>
      ) : null}
    </EditorSection>
  );
}

export default BranchParentSection;
