import { useEffect, useRef } from "react";
import { __, sprintf } from "@wordpress/i18n";
import SetupFrame from "./SetupFrame";
import StepCard from "./StepCard";
import StepStrip from "./StepStrip";

/**
 * The frame every setup step renders inside.
 *
 * Focus moves to the step heading on every step change — not to the page
 * title. The page has not changed, the step has, so that is what someone
 * using a screen reader needs to hear.
 */
export function WizardShell({
  stepId,
  stepNumber,
  totalSteps,
  steps,
  title,
  intro,
  onDismiss,
  children,
}) {
  const headingRef = useRef(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, [stepId]);

  return (
    <SetupFrame
      onLeave={onDismiss}
      note={sprintf(
        /* translators: 1: current step number, 2: total steps. */
        __("Step %1$d of %2$d", "foundhint-local-seo"),
        stepNumber,
        totalSteps,
      )}
    >
      <StepStrip steps={steps} current={stepId} />
      <StepCard ref={headingRef} title={title} intro={intro}>
        {children}
      </StepCard>
    </SetupFrame>
  );
}

export default WizardShell;
