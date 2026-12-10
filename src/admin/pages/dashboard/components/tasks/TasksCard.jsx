import { useRef, useState } from "react";
import { __, _n, sprintf } from "@wordpress/i18n";
import { CheckIcon } from "lucide-react";
import useSelectedLocation from "@/hooks/useSelectedLocation";
import ReplyDialog from "@/pages/reviews/components/ReplyDialog";
import {
  useGetTasksQuery,
  useUpdateTaskMutation,
} from "@/store/api/dashboardApi";
import DashboardCard from "../DashboardCard";
import { replyContext } from "../../lib/reviews";
import { VISIBLE_TASKS } from "../../lib/tasks";
import TaskRow from "./TaskRow";

/**
 * To-do: what to do next, written by FoundHint from the profile, reviews
 * and posts (`App\Dashboard\Tasks`). Each task links to where it is fixed;
 * the "⋯" menu snoozes or dismisses it for the current user. A dismissed
 * task comes back only if its problem is fixed and then returns.
 *
 * @param {Object} props
 * @param {Object} props.reply The listing's reply context, from `GET /dashboard`.
 */
export function TasksCard({ reply }) {
  const { locationId, ready } = useSelectedLocation();
  const { data, isLoading, isError, refetch } = useGetTasksQuery(locationId, {
    skip: !ready,
  });
  const [updateTask] = useUpdateTaskMutation();
  const [replying, setReplying] = useState(null);
  const [all, setAll] = useState(false);
  const [notice, setNotice] = useState("");
  // The row a snooze or dismissal removes held focus; keep it in the card.
  const listRef = useRef(null);
  const tasks = data ?? [];
  const shown = all ? tasks : tasks.slice(0, VISIBLE_TASKS);

  const choose = (task, action, days) => {
    updateTask({ id: task.id, action, days, locationId });
    setNotice(
      action === "dismiss"
        ? __("Task dismissed.", "foundhint-local-seo")
        : sprintf(
            /* translators: %d: number of days. */
            _n(
              "Task snoozed for %d day.",
              "Task snoozed for %d days.",
              days,
              "foundhint-local-seo",
            ),
            days,
          ),
    );
  };

  return (
    <DashboardCard
      title={__("To-do", "foundhint-local-seo")}
      isLoading={!ready || isLoading}
      isError={isError}
      errorTitle={__("We couldn't load your tasks", "foundhint-local-seo")}
      errorText={__("Try again in a moment.", "foundhint-local-seo")}
      onRetry={refetch}
      skeletonClassName="fhint:h-56"
    >
      <p aria-live="polite" className="fhint:sr-only">
        {notice}
      </p>

      <div
        ref={listRef}
        tabIndex={-1}
        role="group"
        aria-label={__("Tasks", "foundhint-local-seo")}
        className="fhint:grid fhint:gap-3 fhint:outline-none"
      >
        {tasks.length ? (
          <>
            <ul className="fhint:m-0 fhint:grid fhint:list-none fhint:p-0">
              {shown.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  onReply={setReplying}
                  onChoose={choose}
                  focusAfter={listRef}
                />
              ))}
            </ul>
            {tasks.length > VISIBLE_TASKS ? (
              <button
                type="button"
                aria-expanded={all}
                onClick={() => setAll((now) => !now)}
                className="fhint:cursor-pointer fhint:justify-self-start fhint:border-0 fhint:bg-transparent fhint:p-0 fhint:text-[13px] fhint:font-bold fhint:text-link-accent fhint:hover:underline"
              >
                {all
                  ? __("Show fewer", "foundhint-local-seo")
                  : sprintf(
                      /* translators: %d: number of tasks. */
                      __("Show all %d tasks", "foundhint-local-seo"),
                      tasks.length,
                    )}
              </button>
            ) : null}
          </>
        ) : (
          <div className="fhint:flex fhint:items-center fhint:gap-2.5 fhint:border fhint:border-dashed fhint:border-input fhint:px-4.5 fhint:py-5.5">
            <CheckIcon
              aria-hidden="true"
              className="fhint:size-4 fhint:text-success"
            />
            <span className="fhint:text-[13.5px]">
              {__(
                "You're all caught up. New tasks appear here when something needs you.",
                "foundhint-local-seo",
              )}
            </span>
          </div>
        )}
      </div>

      {replying ? (
        <ReplyDialog
          review={replying}
          context={replyContext(reply)}
          onClose={() => setReplying(null)}
        />
      ) : null}
    </DashboardCard>
  );
}

export default TasksCard;
