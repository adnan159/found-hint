import { useRef, useState } from "react";
import { __, _n, sprintf } from "@wordpress/i18n";
import { ListTodoIcon } from "lucide-react";
import Panel from "@/components/Panel";
import { Skeleton } from "@/components/ui/skeleton";
import useSelectedLocation from "@/hooks/useSelectedLocation";
import ReplyDialog from "@/pages/reviews/components/ReplyDialog";
import {
  useGetTasksQuery,
  useUpdateTaskMutation,
} from "@/store/api/dashboardApi";
import CardError from "../CardError";
import { replyContext } from "../../lib/reviews";
import TaskList from "./TaskList";

/**
 * To-do: what to do next, written by FoundHint from the profile, reviews
 * and posts (`App\Dashboard\Tasks`). Each task links to where it is fixed;
 * the "⋯" menu snoozes or dismisses it for the current user. A dismissed
 * task comes back only if its problem is fixed and then returns. Drawn by
 * `Panel`, as Customer Activity.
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
  const [notice, setNotice] = useState("");
  // The row a snooze or dismissal removes held focus; keep it in the card.
  const listRef = useRef(null);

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
    <Panel icon={ListTodoIcon} title={__("To-Do", "foundhint-local-seo")}>
      <p aria-live="polite" className="fhint:sr-only">
        {notice}
      </p>

      {!ready || isLoading ? (
        <Skeleton className="fhint:h-56 fhint:w-full" />
      ) : isError ? (
        <CardError
          title={__("We couldn't load your tasks", "foundhint-local-seo")}
          text={__("Try again in a moment.", "foundhint-local-seo")}
          onRetry={refetch}
        />
      ) : (
        <div
          ref={listRef}
          tabIndex={-1}
          role="group"
          aria-label={__("Tasks", "foundhint-local-seo")}
          className="fhint:grid fhint:gap-5 fhint:outline-none"
        >
          <TaskList
            tasks={data ?? []}
            onReply={setReplying}
            onChoose={choose}
            focusAfter={listRef}
          />
        </div>
      )}

      {replying ? (
        <ReplyDialog
          review={replying}
          context={replyContext(reply)}
          onClose={() => setReplying(null)}
        />
      ) : null}
    </Panel>
  );
}

export default TasksCard;
