import { __ } from "@wordpress/i18n";
import { cn } from "cn";
import { activateUrl, licenseInactive, upgradeUrl } from "@/lib/pro";
import { focus, help } from "@/pages/profile/styles";

/**
 * One line under "When to publish" without FoundHint Premium: what schedules
 * posts and where to get it — or, with its licence not active, where to
 * activate it.
 */
export function ScheduleNote() {
  const inactive = Boolean(licenseInactive() && activateUrl());

  return (
    <span className={help}>
      {inactive
        ? __(
            "Activate your FoundHint Premium licence to schedule posts.",
            "foundhint-local-seo",
          )
        : __(
            "Want it to go out at a date and time you choose? FoundHint Premium, a separate plugin, schedules posts.",
            "foundhint-local-seo",
          )}{" "}
      <a
        href={inactive ? activateUrl() : upgradeUrl()}
        target={inactive ? undefined : "_blank"}
        rel={inactive ? undefined : "noopener noreferrer"}
        className={cn(
          "fhint:font-bold fhint:text-notice-foreground! fhint:underline fhint:underline-offset-2",
          focus,
        )}
      >
        {inactive
          ? __("Activate licence", "foundhint-local-seo")
          : __("Unlock with Premium", "foundhint-local-seo")}
        {inactive ? null : (
          <span className="fhint:sr-only">
            {__("(opens in a new tab)", "foundhint-local-seo")}
          </span>
        )}
      </a>
    </span>
  );
}

export default ScheduleNote;
