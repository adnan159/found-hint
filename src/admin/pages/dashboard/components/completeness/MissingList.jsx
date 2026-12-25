import { __, sprintf } from "@wordpress/i18n";
import { XIcon } from "lucide-react";
import { Link } from "react-router";
import { itemLabels, itemRoute } from "../../lib/completeness";

/**
 * What is still missing, each with **Fix**, which opens the screen and tab
 * that holds the field.
 *
 * @param {Object}   props
 * @param {Object[]} props.items Checklist items that did not pass.
 */
export function MissingList({ items }) {
  if (!items.length) {
    return null;
  }

  return (
    <ul className="fhint:m-0 fhint:grid fhint:list-none fhint:p-0">
      {items.map((item) => {
        const { todo } = itemLabels(item.id);

        return (
          <li
            key={item.id}
            className="fhint:m-0 fhint:flex fhint:items-center fhint:gap-2.5 fhint:border-b fhint:border-b-border fhint:py-2.25 fhint:first:pt-0"
          >
            <span
              aria-hidden="true"
              className="fhint:grid fhint:size-4.5 fhint:flex-none fhint:place-items-center fhint:rounded-full fhint:bg-destructive-tint fhint:text-destructive"
            >
              <XIcon className="fhint:size-3" />
            </span>
            <span className="fhint:min-w-0 fhint:flex-1 fhint:text-[13.5px]">
              {todo}
            </span>
            <Link
              to={itemRoute(item)}
              aria-label={sprintf(
                /* translators: %s: what is missing, e.g. "Add your logo". */
                __("Fix: %s", "foundhint-local-seo"),
                todo,
              )}
              className="fhint:rounded-full fhint:bg-notice fhint:px-3 fhint:py-1.25 fhint:text-[12px] fhint:font-bold fhint:text-link-accent! fhint:no-underline fhint:hover:underline"
            >
              {__("Fix", "foundhint-local-seo")}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default MissingList;
