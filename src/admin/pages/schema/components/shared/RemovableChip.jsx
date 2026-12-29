import { __, sprintf } from "@wordpress/i18n";
import { XIcon } from "lucide-react";
import { cn } from "cn";
import { focus } from "@/pages/profile/styles";

/**
 * One item of a list the owner builds, such as a topic or a service area,
 * with its remove button.
 *
 * @param {Object}        props
 * @param {string}        props.text
 * @param {string}        [props.note] A quieter word after it.
 * @param {Function|null} props.onRemove Null while the field is read-only.
 */
export function RemovableChip({ text, note, onRemove }) {
  return (
    <li
      className={cn(
        "fhint:m-0 fhint:inline-flex fhint:min-h-7 fhint:min-w-0 fhint:items-center fhint:gap-1 fhint:rounded-full fhint:border fhint:border-border fhint:bg-muted fhint:pl-2.5 fhint:text-sm fhint:font-bold",
        onRemove ? "fhint:pr-0.5" : "fhint:pr-2.5",
      )}
    >
      <span className="fhint:min-w-0 fhint:break-words">{text}</span>
      {note ? (
        <span className="fhint:font-normal fhint:text-muted-strong">
          {note}
        </span>
      ) : null}
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          aria-label={sprintf(
            /* translators: %s: an item, e.g. "Local SEO". */
            __("Remove %s", "foundhint-local-seo"),
            text,
          )}
          className={cn(
            "fhint:grid fhint:size-6 fhint:flex-none fhint:cursor-pointer fhint:place-items-center fhint:rounded-full fhint:border-0 fhint:bg-transparent fhint:p-0 fhint:text-muted-strong fhint:hover:bg-card fhint:hover:text-foreground",
            focus,
          )}
        >
          <XIcon aria-hidden="true" className="fhint:size-3" />
        </button>
      ) : null}
    </li>
  );
}

export default RemovableChip;
