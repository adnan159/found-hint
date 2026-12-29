import { __ } from "@wordpress/i18n";
import { cn } from "cn";
import { CheckIcon } from "lucide-react";
import { panel } from "@/lib/panelStyles";

/** The steps in a row: done, the one being answered, and those to come. */
export function StepStrip({ steps, current }) {
  return (
    <ol
      className={cn(
        panel,
        "fhint:m-0 fhint:flex fhint:list-none fhint:flex-wrap fhint:gap-x-5 fhint:gap-y-2 fhint:px-5.5 fhint:py-3.5",
      )}
    >
      {steps.map((step) => {
        const active = step.id === current;

        return (
          <li
            key={step.id}
            aria-current={active ? "step" : undefined}
            className={cn(
              "fhint:m-0 fhint:flex fhint:items-center fhint:gap-2 fhint:text-sm",
              active
                ? "fhint:font-bold fhint:text-foreground"
                : "fhint:text-muted-strong",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "fhint:grid fhint:size-5 fhint:flex-none fhint:place-items-center fhint:rounded-full fhint:text-[11px] fhint:font-bold",
                step.done
                  ? "fhint:bg-success fhint:text-success-foreground"
                  : active
                    ? "fhint:bg-primary fhint:text-primary-foreground"
                    : "fhint:bg-muted fhint:text-muted-strong",
              )}
            >
              {step.done ? (
                <CheckIcon className="fhint:size-3" />
              ) : (
                step.position
              )}
            </span>
            {step.label}
            {step.done ? (
              <span className="fhint:sr-only">
                {__("(done)", "foundhint-local-seo")}
              </span>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

export default StepStrip;
