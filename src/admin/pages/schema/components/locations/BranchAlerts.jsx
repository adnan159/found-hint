import { CircleAlertIcon, TriangleAlertIcon } from "lucide-react";
import { cn } from "cn";
import { issueText } from "../../lib/locations";

/** What keeps a branch from publishing, or needs a look. */
export function BranchAlerts({ issues }) {
  const alerts = issues.filter((issue) => issue.level !== "rec");

  if (!alerts.length) {
    return null;
  }

  return (
    <div aria-live="polite" className="fhint:grid fhint:gap-2">
      {alerts.map((issue) => {
        const words = issueText(issue);
        const block = issue.level === "block";
        const Icon = block ? CircleAlertIcon : TriangleAlertIcon;

        return (
          <div
            key={issue.code}
            className={cn(
              "fhint:flex fhint:items-start fhint:gap-2.5 fhint:border fhint:px-5 fhint:py-3 fhint:text-sm fhint:leading-normal",
              block
                ? "fhint:border-destructive/30 fhint:bg-destructive-tint fhint:text-destructive"
                : "fhint:border-warning-border fhint:bg-warning fhint:text-warning-foreground",
            )}
          >
            <Icon
              aria-hidden="true"
              className="fhint:mt-0.5 fhint:size-4 fhint:shrink-0"
            />
            <span>
              <strong>{words.title}</strong> {words.text}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default BranchAlerts;
