import { __ } from "@wordpress/i18n";
import { cn } from "cn";
import { upgradeUrl } from "@/lib/pro";
import { focus, help } from "@/pages/profile/styles";

/**
 * One line under "When to publish" without FoundHint Premium: what schedules
 * posts and where to get it.
 */
export function ScheduleNote() {
  return (
    <span className={help}>
      {__(
        "Want it to go out at a date and time you choose? FoundHint Premium, a separate plugin, schedules posts.",
        "foundhint-local-seo",
      )}{" "}
      <a
        href={upgradeUrl()}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          "fhint:font-bold fhint:text-notice-foreground! fhint:underline fhint:underline-offset-2",
          focus,
        )}
      >
        {__("Unlock with Premium", "foundhint-local-seo")}
        <span className="fhint:sr-only">
          {__("(opens in a new tab)", "foundhint-local-seo")}
        </span>
      </a>
    </span>
  );
}

export default ScheduleNote;
