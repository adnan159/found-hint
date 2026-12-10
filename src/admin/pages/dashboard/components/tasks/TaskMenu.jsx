import { useRef } from "react";
import { __, sprintf } from "@wordpress/i18n";
import { MoreHorizontalIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/**
 * The "⋯" menu on a task: snooze it for a day or a week, or dismiss it.
 * Each applies to the current user only.
 *
 * @param {Object}   props
 * @param {string}   props.title    The task's title, for the button's name.
 * @param {Function} props.onChoose `(action, days)`.
 * @param {Object}   props.focusAfter Where focus goes once a choice removes
 *                                    the task (and with it this button).
 */
export function TaskMenu({ title, onChoose, focusAfter }) {
  const chosen = useRef(false);
  const choose = (action, days) => {
    chosen.current = true;
    onChoose(action, days);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={sprintf(
          /* translators: %s: the task, e.g. "Add your logo". */
          __("More options: %s", "foundhint-local-seo"),
          title,
        )}
        className="fhint:grid fhint:size-7 fhint:flex-none fhint:cursor-pointer fhint:place-items-center fhint:rounded-full fhint:border-0 fhint:bg-transparent fhint:text-muted-strong fhint:hover:bg-muted fhint:focus-visible:outline-2 fhint:focus-visible:outline-ring"
      >
        <MoreHorizontalIcon aria-hidden="true" className="fhint:size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="fhint:w-44"
        finalFocus={() =>
          // Closed without a choice: back to this button, as usual.
          chosen.current ? focusAfter.current : true
        }
      >
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => choose("snooze", 1)}>
            {__("Snooze for 1 day", "foundhint-local-seo")}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => choose("snooze", 7)}>
            {__("Snooze for 7 days", "foundhint-local-seo")}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => choose("dismiss")}>
            {__("Dismiss", "foundhint-local-seo")}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default TaskMenu;
