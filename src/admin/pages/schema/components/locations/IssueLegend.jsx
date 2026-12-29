import { __ } from "@wordpress/i18n";
import { cn } from "cn";

/** What the colours in the Warnings column mean, under `LocationTable`. */
export function IssueLegend() {
  const items = [
    [
      "fhint:bg-destructive",
      __("Blocking: nothing publishes until fixed", "foundhint-local-seo"),
    ],
    [
      "fhint:bg-warning-foreground",
      __("Warning: publishes, but check it", "foundhint-local-seo"),
    ],
    [
      "fhint:bg-muted-foreground",
      __("Recommended: optional improvements", "foundhint-local-seo"),
    ],
  ];

  return (
    <div className="fhint:flex fhint:flex-wrap fhint:gap-x-5 fhint:gap-y-1.5 fhint:border-t fhint:border-t-border fhint:px-5.5 fhint:py-3 fhint:text-sm fhint:text-muted-strong">
      {items.map(([dot, text]) => (
        <span
          key={text}
          className="fhint:inline-flex fhint:items-center fhint:gap-1.5"
        >
          <span
            aria-hidden="true"
            className={cn("fhint:size-2 fhint:rounded-full", dot)}
          />
          {text}
        </span>
      ))}
    </div>
  );
}

export default IssueLegend;
