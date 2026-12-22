import { __, sprintf } from "@wordpress/i18n";
import { Link } from "react-router";
import { cn } from "cn";
import { describeTask } from "../../lib/tasks";
import TaskMenu from "./TaskMenu";

const action =
  "fhint:inline-flex fhint:items-center fhint:justify-center fhint:flex-none fhint:cursor-pointer fhint:rounded-full fhint:border-0 fhint:bg-notice fhint:px-3 fhint:min-h-8.5 fhint:py-1.25 fhint:text-[12px] fhint:font-bold fhint:text-link-accent! fhint:no-underline fhint:hover:underline fhint:focus-visible:outline-2 fhint:focus-visible:outline-ring";

/**
 * One task: a priority dot (with its word for screen readers), what to do
 * and why, the button that does it, and the "⋯" menu.
 *
 * @param {Object}   props
 * @param {Object}   props.task     From `GET /dashboard/tasks`.
 * @param {Function} props.onReply  Open the reply dialog for a review.
 * @param {Function} props.onChoose `(task, action, days)`.
 * @param {Object}   props.focusAfter Ref to focus once the task is gone.
 */
export function TaskRow({ task, onReply, onChoose, focusAfter }) {
  const text = describeTask(task);
  const high = task.tone === "high";
  const name = sprintf(
    /* translators: 1: button word, e.g. "Fix"; 2: the task. */
    __("%1$s: %2$s", "foundhint-local-seo"),
    text.label,
    text.title,
  );

  return (
    <li className="fhint:m-0 fhint:flex fhint:items-start fhint:gap-2.5 fhint:border-b fhint:border-b-border fhint:py-3.5 fhint:first:pt-0 fhint:last:border-b-0 fhint:last:pb-0">
      <span
        aria-hidden="true"
        className={cn(
          "fhint:mt-1.5 fhint:size-2 fhint:flex-none fhint:rounded-full",
          high ? "fhint:bg-destructive" : "fhint:bg-[#B26A00]",
        )}
      />
      <span className="fhint:sr-only">
        {high
          ? __("High priority:", "foundhint-local-seo")
          : __("Medium priority:", "foundhint-local-seo")}
      </span>
      <div className="fhint:grid fhint:min-w-0 fhint:flex-1 fhint:gap-0.5">
        <strong className="fhint:text-[13.5px]">{text.title}</strong>
        {text.detail ? (
          <span className="fhint:text-[12.5px] fhint:text-muted-strong">
            {text.detail}
          </span>
        ) : null}
      </div>
      {text.action.reply ? (
        <button
          type="button"
          aria-label={name}
          className={action}
          onClick={() => onReply(text.action.reply)}
        >
          {text.label}
        </button>
      ) : (
        <Link to={text.action.to} aria-label={name} className={action}>
          {text.label}
        </Link>
      )}
      <TaskMenu
        title={text.title}
        onChoose={(choice, days) => onChoose(task, choice, days)}
        focusAfter={focusAfter}
      />
    </li>
  );
}

export default TaskRow;
