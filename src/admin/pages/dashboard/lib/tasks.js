import { __, _n, sprintf } from "@wordpress/i18n";
import { relativeTime } from "@/lib/relativeTime";
import { itemLabels, itemRoute } from "./completeness";
import { reviewerName } from "./reviews";

/** Tasks shown before "Show all". */
export const VISIBLE_TASKS = 5;

/**
 * What a task says and what its button does. The server sends types and
 * figures (`App\Dashboard\Tasks`); the words live here so they translate.
 *
 * `action` is either `{ to }` (a route) or `{ reply: review }` (open the
 * reply dialog for that review).
 *
 * @param {Object} task From `GET /dashboard/tasks`.
 * @return {{title: string, detail: string, label: string, action: Object}}
 */
export function describeTask(task) {
  const fix = __("Fix", "foundhint-local-seo");

  switch (task.type) {
    case "gap":
      return {
        title: itemLabels(task.item).todo,
        detail: __("Missing from your profile.", "foundhint-local-seo"),
        label: fix,
        action: { to: itemRoute(task) },
      };

    case "low_review":
      return {
        title: sprintf(
          /* translators: 1: star rating, 2: reviewer's name. */
          __("Reply to a %1$d-star review from %2$s", "foundhint-local-seo"),
          task.review?.star_rating ?? 0,
          reviewerName(task.review ?? {}),
        ),
        detail: sprintf(
          /* translators: %s: when, e.g. "3 days ago". */
          __(
            "Left %s and still waiting. Unhappy reviews hurt most without an answer.",
            "foundhint-local-seo",
          ),
          relativeTime(task.review?.reviewed_at),
        ),
        label: __("Reply", "foundhint-local-seo"),
        action: { reply: task.review },
      };

    case "unanswered":
      return {
        title: sprintf(
          /* translators: %d: number of reviews. */
          _n(
            "%d review is waiting for a reply",
            "%d reviews are waiting for a reply",
            task.count,
            "foundhint-local-seo",
          ),
          task.count,
        ),
        detail: __(
          "Answering every review shows customers you listen.",
          "foundhint-local-seo",
        ),
        label: __("Reply", "foundhint-local-seo"),
        action: { to: "/reviews" },
      };

    case "description_missing":
      return {
        title: __("Write a business description", "foundhint-local-seo"),
        detail: __(
          "Say what you do and where, in your customers' words.",
          "foundhint-local-seo",
        ),
        label: fix,
        action: { to: itemRoute(task) },
      };

    case "description":
      return {
        title: __(
          "Your business description needs work",
          "foundhint-local-seo",
        ),
        detail: descriptionDetail(task),
        label: fix,
        action: { to: itemRoute(task) },
      };

    case "no_post":
      return {
        title:
          task.days === null
            ? __("Publish your first Google post", "foundhint-local-seo")
            : sprintf(
                /* translators: %d: number of days. */
                _n(
                  "No post in %d day",
                  "No post in %d days",
                  task.days,
                  "foundhint-local-seo",
                ),
                task.days,
              ),
        detail: __(
          "A post a week keeps your profile fresh on Google.",
          "foundhint-local-seo",
        ),
        label: __("Create", "foundhint-local-seo"),
        action: { to: "/posts" },
      };

    default:
      return { title: task.type, detail: "", label: fix, action: { to: "/" } };
  }
}

function descriptionDetail(task) {
  if (task.short && !task.has_city) {
    return sprintf(
      /* translators: %d: number of characters. */
      __(
        "It is %d characters and doesn't name your city. Aim for 250 or more and mention where you are.",
        "foundhint-local-seo",
      ),
      task.length,
    );
  }

  if (task.short) {
    return sprintf(
      /* translators: %d: number of characters. */
      __("It is %d characters. Aim for 250 or more.", "foundhint-local-seo"),
      task.length,
    );
  }

  return __(
    "It doesn't name your city. Mention where you are so local searches match it.",
    "foundhint-local-seo",
  );
}
