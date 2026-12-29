import { __, sprintf } from "@wordpress/i18n";
import { cn } from "cn";
import { CheckIcon, MinusIcon, XIcon } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { isSettled, statusLabel, stepLabel } from "../../lib/importSteps";

const LOOKS = {
  waiting: { look: "fhint:bg-muted" },
  imported: {
    look: "fhint:bg-success fhint:text-success-foreground",
    Icon: CheckIcon,
  },
  unchanged: {
    look: "fhint:bg-success fhint:text-success-foreground",
    Icon: CheckIcon,
  },
  empty: { look: "fhint:bg-muted fhint:text-muted-strong", Icon: MinusIcon },
  failed: {
    look: "fhint:bg-destructive fhint:text-primary-foreground",
    Icon: XIcon,
  },
};

/** A picture of the word at the end of the row, so hidden from readers. */
function Mark({ state }) {
  if (state === "running") {
    return <Spinner className="fhint:size-5 fhint:flex-none" />;
  }

  const { look, Icon } = LOOKS[state] ?? LOOKS.waiting;

  return (
    <span
      aria-hidden="true"
      className={cn(
        "fhint:grid fhint:size-5 fhint:flex-none fhint:place-items-center fhint:rounded-full",
        look,
      )}
    >
      {Icon ? <Icon className="fhint:size-3" /> : null}
    </span>
  );
}

/** What is imported, and how far it has got. */
export function ImportProgress({ steps, progress, started }) {
  const settled = steps.filter((step) => isSettled(progress[step.id])).length;

  return (
    <div className="fhint:grid fhint:gap-4">
      <div
        role="progressbar"
        aria-label={__("Import progress", "foundhint-local-seo")}
        aria-valuemin={0}
        aria-valuemax={steps.length}
        aria-valuenow={settled}
        aria-valuetext={sprintf(
          /* translators: 1: steps finished, 2: steps in all. */
          __("%1$d of %2$d steps done", "foundhint-local-seo"),
          settled,
          steps.length,
        )}
        className="fhint:h-2 fhint:w-full fhint:bg-band-empty"
      >
        <div
          className="fhint:h-full fhint:bg-primary fhint:transition-[width] fhint:duration-300"
          style={{ width: `${(settled / steps.length) * 100}%` }}
        />
      </div>
      <ul className="fhint:m-0 fhint:grid fhint:list-none fhint:p-0">
        {steps.map((step) => {
          const state = progress[step.id] ?? "waiting";

          return (
            <li
              key={step.id}
              className="fhint:m-0 fhint:flex fhint:items-center fhint:gap-3 fhint:border-b fhint:border-b-border fhint:py-3 fhint:last:border-b-0 fhint:last:pb-0"
            >
              <Mark state={state} />
              <span className="fhint:min-w-0 fhint:flex-1 fhint:text-sm fhint:font-bold">
                {stepLabel(step.id)}
              </span>
              <span
                className={cn(
                  "fhint:text-sm",
                  state === "failed"
                    ? "fhint:font-bold fhint:text-destructive"
                    : "fhint:text-muted-strong",
                )}
              >
                {started ? statusLabel(state) : ""}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default ImportProgress;
