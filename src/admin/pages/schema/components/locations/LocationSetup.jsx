import { __, sprintf } from "@wordpress/i18n";
import { cn } from "cn";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import useLocationSetup from "../../hooks/useLocationSetup";
import { setupCopy } from "../../lib/setupCopy";
import { dialogButton, groupHead, muted, primaryAction } from "../styles";
import HeadOfficeForm from "./setup/HeadOfficeForm";
import MainStep from "./setup/MainStep";
import RolesStep from "./setup/RolesStep";
import VisitStep from "./setup/VisitStep";

/**
 * Location setup (design B), three steps:
 * 1. Which one is your main business? — a Google profile, or a head office
 *    typed by hand.
 * 2. Do customers visit it? — a LocalBusiness, or a head office described
 *    by the Organization.
 * 3. Confirm the other profiles — each a branch (published here) or a
 *    separate business (its own website), FoundHint's suggestion marked.
 *
 * @param {Object}   props
 * @param {Object}   props.setup   `roster.setup`.
 * @param {Function} props.onClose Close it.
 */
export function LocationSetup({ setup, onClose }) {
  const form = useLocationSetup(setup, onClose);
  const copy = setupCopy(form);
  const { step } = form;

  return (
    <Dialog open onOpenChange={(open) => (open ? null : onClose())}>
      <DialogContent className="fhint:grid fhint:max-h-[90vh] fhint:sm:max-w-180 fhint:grid-rows-[auto_minmax(0,1fr)_auto] fhint:gap-0 fhint:p-0">
        <div className="fhint:grid fhint:gap-1.5 fhint:border-b fhint:border-b-border fhint:px-6 fhint:pt-5 fhint:pb-4">
          <span className={groupHead}>
            {sprintf(
              /* translators: %d: the step, 1 to 3. */
              __("Location setup · Step %d of 3", "foundhint-local-seo"),
              step,
            )}
          </span>
          <DialogTitle className="fhint:m-0 fhint:text-lg fhint:font-bold">
            {copy.title}
          </DialogTitle>
          <DialogDescription className={cn(muted, "fhint:m-0")}>
            {copy.sub}
          </DialogDescription>
          <div
            aria-hidden="true"
            className="fhint:grid fhint:grid-cols-3 fhint:gap-1.5 fhint:pt-1"
          >
            {[1, 2, 3].map((index) => (
              <span
                key={index}
                className={cn(
                  "fhint:h-1",
                  index <= step ? "fhint:bg-primary" : "fhint:bg-border",
                )}
              />
            ))}
          </div>
        </div>

        <div className="fhint-scroll fhint:grid fhint:content-start fhint:gap-3 fhint:overflow-y-auto fhint:px-6 fhint:py-5">
          {step === 1 && form.manual ? <HeadOfficeForm form={form} /> : null}
          {step === 1 && !form.manual ? (
            <MainStep form={form} hadHeadOffice={Boolean(setup.manual)} />
          ) : null}
          {step === 2 ? <VisitStep form={form} /> : null}
          {step === 3 ? <RolesStep form={form} /> : null}
        </div>

        <div className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-3 fhint:border-t fhint:border-t-border fhint:px-6 fhint:py-4">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => form.setStep(step - 1)}
              className={dialogButton}
            >
              {__("Back", "foundhint-local-seo")}
            </button>
          ) : null}
          <span className={cn(muted, "fhint:flex-1")}>{copy.foot}</span>
          <button type="button" onClick={onClose} className={dialogButton}>
            {__("Cancel", "foundhint-local-seo")}
          </button>
          <button
            type="button"
            disabled={form.nextOff || form.saving}
            onClick={() => (step < 3 ? form.setStep(step + 1) : form.finish())}
            className={primaryAction}
          >
            {step < 3
              ? __("Continue", "foundhint-local-seo")
              : form.saving
                ? __("Saving…", "foundhint-local-seo")
                : __("Generate Schema", "foundhint-local-seo")}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default LocationSetup;
