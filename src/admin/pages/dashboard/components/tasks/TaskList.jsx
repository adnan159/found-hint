import ActionButton from "@/components/ActionButton";
import { useState } from "react";
import { __, sprintf } from "@wordpress/i18n";
import { CheckIcon } from "lucide-react";
import { VISIBLE_TASKS } from "../../lib/tasks";
import TaskRow from "./TaskRow";

/**
 * The tasks, the first few until **Show All**, or that there are none.
 *
 * @param {Object}   props
 * @param {Object[]} props.tasks      From `GET /dashboard/tasks`.
 * @param {Function} props.onReply    Open the reply dialog for a review.
 * @param {Function} props.onChoose   `(task, action, days)`.
 * @param {Object}   props.focusAfter Ref to focus once a task is gone.
 */
export function TaskList({ tasks, onReply, onChoose, focusAfter }) {
  const [all, setAll] = useState(false);
  const shown = all ? tasks : tasks.slice(0, VISIBLE_TASKS);

  if (!tasks.length) {
    return (
      <div className="fhint:flex fhint:items-center fhint:gap-2.5 fhint:border fhint:border-dashed fhint:border-input fhint:px-4.5 fhint:py-5.5">
        <CheckIcon
          aria-hidden="true"
          className="fhint:size-4 fhint:text-success"
        />
        <span className="fhint:text-sm">
          {__(
            "You're all caught up. New tasks appear here when something needs you.",
            "foundhint-local-seo",
          )}
        </span>
      </div>
    );
  }

  return (
    <>
      <ul className="fhint:m-0 fhint:grid fhint:list-none fhint:p-0">
        {shown.map((task) => (
          <TaskRow
            key={task.id}
            task={task}
            onReply={onReply}
            onChoose={onChoose}
            focusAfter={focusAfter}
          />
        ))}
      </ul>
      {tasks.length > VISIBLE_TASKS ? (
        <ActionButton
          variant="outline"
          type="button"
          aria-expanded={all}
          onClick={() => setAll((now) => !now)}
          className="fhint:justify-self-start"
        >
          {all
            ? __("Show Fewer", "foundhint-local-seo")
            : sprintf(
                /* translators: %d: number of tasks. */
                __("Show All %d Tasks", "foundhint-local-seo"),
                tasks.length,
              )}
        </ActionButton>
      ) : null}
    </>
  );
}

export default TaskList;
