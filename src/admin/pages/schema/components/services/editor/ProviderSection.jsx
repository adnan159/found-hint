import { Building2Icon } from "lucide-react";
import { __, sprintf } from "@wordpress/i18n";
import OptionCard from "../../shared/OptionCard";
import { chip, label } from "../../styles";
import EditorSection from "./EditorSection";
import FieldError from "./FieldError";
import PersonFields from "./PersonFields";

/**
 * 02 Service provider: the main business or chosen branches, and an
 * optional person or partner company who does the work.
 *
 * @param {Object} props
 * @param {Object} props.form    From the editor.
 * @param {Object} props.options `{ business, branches }`.
 * @param {number} props.list    The branch in view (0: the business).
 */
export function ProviderSection({ form, options, list }) {
  const { values, set, locked, errors, field } = form;
  const branches = options.branches ?? [];
  const provider = values.provider;

  const modes = [
    [
      "business",
      __("Main business", "foundhint-local-seo"),
      sprintf(
        /* translators: %s: the business name. */
        __("%s, from Business schema.", "foundhint-local-seo"),
        options.business,
      ),
    ],
    [
      "branches",
      __("Specific branches", "foundhint-local-seo"),
      branches.length
        ? __(
            "One or more branches from Location schema.",
            "foundhint-local-seo",
          )
        : __("Your business has no branches.", "foundhint-local-seo"),
    ],
  ];

  const pickMode = (mode) =>
    set({
      provider: {
        mode,
        // Opened from a branch: that branch provides it.
        branch_ids: mode === "branches" && list ? [list] : provider.branch_ids,
      },
    });

  const toggleBranch = (id) =>
    set({
      provider: {
        mode: "branches",
        branch_ids: provider.branch_ids.includes(id)
          ? provider.branch_ids.filter((item) => item !== id)
          : [...provider.branch_ids, id],
      },
    });

  return (
    <EditorSection
      icon={Building2Icon}
      title={__("Service provider", "foundhint-local-seo")}
      hint={__(
        "Who offers it. The service points at your business or branch, so it never creates a second business.",
        "foundhint-local-seo",
      )}
    >
      <fieldset className="fhint:m-0 fhint:grid fhint:grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))] fhint:gap-2 fhint:border-0 fhint:p-0">
        <legend className="fhint:sr-only">
          {__("Provided by", "foundhint-local-seo")}
        </legend>
        {modes.map(([key, text, body]) => (
          <OptionCard
            key={key}
            name={field("provider")}
            checked={provider.mode === key}
            disabled={locked || (key === "branches" && !branches.length)}
            onPick={() => pickMode(key)}
            title={text}
            body={body}
          />
        ))}
      </fieldset>

      {provider.mode === "branches" ? (
        <div className="fhint:grid fhint:gap-1.5">
          <span className={label} id={field("branches")}>
            {__("Branches that provide it", "foundhint-local-seo")}
          </span>
          <div
            className="fhint:flex fhint:flex-wrap fhint:gap-1.5"
            role="group"
            aria-labelledby={field("branches")}
          >
            {branches.map((branch) => {
              const on = provider.branch_ids.includes(branch.id);

              return (
                <button
                  key={branch.id}
                  type="button"
                  aria-pressed={on}
                  disabled={locked}
                  onClick={() => toggleBranch(branch.id)}
                  className={chip(on)}
                >
                  {branch.name}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
      <FieldError messages={errors.provider} />

      <PersonFields form={form} />
    </EditorSection>
  );
}

export default ProviderSection;
