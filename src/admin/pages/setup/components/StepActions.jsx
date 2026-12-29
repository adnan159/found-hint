import { __ } from "@wordpress/i18n";
import ActionButton from "@/components/ActionButton";
import { linkButton } from "@/pages/profile/styles";

/**
 * The controls at the foot of every collecting step.
 *
 * "Skip this step" is always offered: setup that cannot be got past is a
 * trap, and a step left unfilled is recoverable from the dashboard
 * checklist afterwards.
 */
export function StepActions({ isSaving, onBack, onSkip, submitLabel }) {
  return (
    <div className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-2.5 fhint:border-t fhint:border-t-border fhint:pt-5">
      <ActionButton type="submit" disabled={isSaving}>
        {isSaving
          ? __("Saving…", "foundhint-local-seo")
          : submitLabel || __("Save and Continue", "foundhint-local-seo")}
      </ActionButton>
      {onBack ? (
        <ActionButton variant="outline" onClick={onBack}>
          {__("Back", "foundhint-local-seo")}
        </ActionButton>
      ) : null}
      <button
        type="button"
        onClick={onSkip}
        className={`${linkButton} fhint:ml-auto`}
      >
        {__("Skip This Step", "foundhint-local-seo")}
      </button>
    </div>
  );
}

export default StepActions;
