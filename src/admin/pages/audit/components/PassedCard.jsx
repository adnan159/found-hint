import { __, _n, sprintf } from "@wordpress/i18n";
import { CheckIcon, ListChecksIcon } from "lucide-react";
import Panel from "@/components/Panel";
import { ruleLabel } from "../lib/audit";

/**
 * The checks that passed, by name.
 *
 * @param {Object}   props
 * @param {Object[]} props.passes
 */
export function PassedCard({ passes }) {
  if (!passes.length) {
    return null;
  }

  return (
    <Panel
      icon={ListChecksIcon}
      title={__("What is already right", "foundhint-local-seo")}
      description={sprintf(
        /* translators: %d: number of checks. */
        _n(
          "%d check passed",
          "%d checks passed",
          passes.length,
          "foundhint-local-seo",
        ),
        passes.length,
      )}
    >
      <ul className="fhint:m-0 fhint:grid fhint:list-none fhint:gap-x-6 fhint:gap-y-3 fhint:p-0 fhint:sm:grid-cols-2 fhint:xl:grid-cols-3">
        {passes.map((pass) => (
          <li
            key={pass.id}
            className="fhint:m-0 fhint:flex fhint:min-w-0 fhint:items-center fhint:gap-2 fhint:text-sm"
          >
            <span
              aria-hidden="true"
              className="fhint:grid fhint:size-4.5 fhint:flex-none fhint:place-items-center fhint:rounded-full fhint:bg-success-tint fhint:text-success"
            >
              <CheckIcon className="fhint:size-3" />
            </span>
            {ruleLabel(pass.rule_id)}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export default PassedCard;
