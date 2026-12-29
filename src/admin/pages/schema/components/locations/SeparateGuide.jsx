import { __, sprintf } from "@wordpress/i18n";
import { TriangleAlertIcon } from "lucide-react";
import { cn } from "cn";
import { groupHead } from "../styles";

/** Why a separate business isn't published here, and how to publish it. */
export function SeparateGuide({ name, domain }) {
  const here = window.location.hostname;
  const steps = [
    __("Copy its schema with the button below.", "foundhint-local-seo"),
    sprintf(
      /* translators: %s: a website domain. */
      __(
        "Paste it into the <head> of %s, or install FoundHint on that site.",
        "foundhint-local-seo",
      ),
      domain,
    ),
    __(
      "Test that page with Google's Rich Results Test.",
      "foundhint-local-seo",
    ),
  ];

  return (
    <>
      <div
        role="note"
        className="fhint:flex fhint:items-start fhint:gap-3 fhint:border fhint:border-warning-border fhint:bg-warning fhint:px-4 fhint:py-3.5"
      >
        <TriangleAlertIcon
          aria-hidden="true"
          className="fhint:mt-0.5 fhint:size-4.5 fhint:shrink-0 fhint:text-warning-foreground"
        />
        <span className="fhint:grid fhint:min-w-0 fhint:gap-1 fhint:text-sm fhint:leading-normal">
          <strong>
            {sprintf(
              /* translators: %s: a website domain. */
              __(
                "This profile's website is %s. Its schema should be published on that site.",
                "foundhint-local-seo",
              ),
              domain,
            )}
          </strong>
          <span className="fhint:text-muted-strong">
            {sprintf(
              /* translators: 1: this site, 2: the profile, 3: its domain. */
              __(
                "FoundHint only adds schema to %1$s, so nothing for %2$s is published here. Copy its schema to %3$s, or install FoundHint on that site.",
                "foundhint-local-seo",
              ),
              here,
              name,
              domain,
            )}
          </span>
        </span>
      </div>

      <div className="fhint:grid fhint:gap-2">
        <h3 className={cn(groupHead, "fhint:m-0")}>
          {__("Publish it on its own website", "foundhint-local-seo")}
        </h3>
        <ol className="fhint:m-0 fhint:grid fhint:list-none fhint:gap-2 fhint:p-0">
          {steps.map((text, index) => (
            <li
              key={index}
              className="fhint:flex fhint:items-start fhint:gap-2.5 fhint:text-sm fhint:leading-normal"
            >
              <span
                aria-hidden="true"
                className="fhint:grid fhint:size-5.5 fhint:shrink-0 fhint:place-items-center fhint:rounded-full fhint:bg-muted fhint:text-[12px] fhint:font-bold"
              >
                {index + 1}
              </span>
              {text}
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}

export default SeparateGuide;
