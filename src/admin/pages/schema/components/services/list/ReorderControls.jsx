import { __, sprintf } from "@wordpress/i18n";
import { ArrowDownIcon, ArrowUpIcon, GripVerticalIcon } from "lucide-react";
import { cn } from "cn";
import { focus } from "@/pages/profile/styles";

const iconButton = cn(
  "fhint:inline-flex fhint:cursor-pointer fhint:items-center fhint:justify-center fhint:border-0 fhint:bg-transparent fhint:p-1.25 fhint:text-muted-strong fhint:enabled:hover:text-foreground fhint:disabled:cursor-default fhint:disabled:opacity-40",
  focus,
);

/**
 * A row's place in the list: the handle to drag it by, and the arrows.
 *
 * @param {Object}   props
 * @param {string}   props.name   The service, for the arrows' labels.
 * @param {boolean}  props.first
 * @param {boolean}  props.last
 * @param {Function} props.onMove Receives -1 (up) or 1 (down).
 */
export function ReorderControls({ name, first, last, onMove }) {
  return (
    <span className="fhint:flex fhint:items-center fhint:gap-1">
      <GripVerticalIcon
        aria-hidden="true"
        className="fhint:size-4 fhint:cursor-grab fhint:text-muted-foreground"
      />
      <button
        type="button"
        disabled={first}
        onClick={() => onMove(-1)}
        aria-label={sprintf(
          /* translators: %s: service name. */
          __("Move %s up", "foundhint-local-seo"),
          name,
        )}
        className={iconButton}
      >
        <ArrowUpIcon aria-hidden="true" className="fhint:size-3.5" />
      </button>
      <button
        type="button"
        disabled={last}
        onClick={() => onMove(1)}
        aria-label={sprintf(
          /* translators: %s: service name. */
          __("Move %s down", "foundhint-local-seo"),
          name,
        )}
        className={iconButton}
      >
        <ArrowDownIcon aria-hidden="true" className="fhint:size-3.5" />
      </button>
    </span>
  );
}

export default ReorderControls;
