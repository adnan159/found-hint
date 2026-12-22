import { __ } from "@wordpress/i18n";
import { CheckIcon, XIcon } from "lucide-react";
import { cn } from "cn";
import { itemLabels } from "../../lib/completeness";

/**
 * Every checklist item, done or not. A tick or a cross and the weight of the
 * text show the state; screen readers hear "done" or "missing".
 *
 * @param {Object}   props
 * @param {Object[]} props.items All checklist items.
 */
export function Checklist({ items }) {
  return (
    <ul className="fhint:m-0 fhint:grid fhint:list-none fhint:gap-x-4 fhint:p-0 fhint:[grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr))]">
      {items.map((item) => {
        const { name } = itemLabels(item.id);
        const Icon = item.passed ? CheckIcon : XIcon;

        return (
          <li
            key={item.id}
            className="fhint:m-0 fhint:flex fhint:items-center fhint:gap-2 fhint:border-b fhint:border-b-border fhint:py-1.5 fhint:text-[13px]"
          >
            <span
              aria-hidden="true"
              className={cn(
                "fhint:grid fhint:size-4 fhint:flex-none fhint:place-items-center fhint:rounded-full",
                item.passed
                  ? "fhint:bg-success-tint fhint:text-success"
                  : "fhint:bg-destructive-tint fhint:text-destructive",
              )}
            >
              <Icon className="fhint:size-2.5" />
            </span>
            <span
              className={cn(
                item.passed
                  ? "fhint:text-foreground-soft"
                  : "fhint:font-bold fhint:text-destructive",
              )}
            >
              {name}
              <span className="fhint:sr-only">
                {item.passed
                  ? __(" — done", "foundhint-local-seo")
                  : __(" — missing", "foundhint-local-seo")}
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export default Checklist;
