import { softAction } from "@/lib/panelStyles";
import { __, sprintf } from "@wordpress/i18n";
import { Link } from "react-router";
import { cn } from "cn";
import { describeTask } from "../../lib/tasks";
import TaskMenu from "./TaskMenu";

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
          high ? "fhint:bg-destructive" : "fhint:bg-band-fair",
        )}
      />
      <span className="fhint:sr-only">
        {high
          ? __("High priority:", "foundhint-local-seo")
          : __("Medium priority:", "foundhint-local-seo")}
      </span>
      <div className="fhint:grid fhint:min-w-0 fhint:flex-1 fhint:gap-0.5">
        <strong className="fhint:text-sm">{text.title}</strong>
        {text.detail ? (
          <span className="fhint:text-sm fhint:text-muted-strong">
            {text.detail}
          </span>
        ) : null}
      </div>
      {text.action.reply ? (
        <button
          type="button"
          aria-label={name}
          className={softAction}
          onClick={() => onReply(text.action.reply)}
        >
          {text.label}
        </button>
      ) : (
        <Link to={text.action.to} aria-label={name} className={softAction}>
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
