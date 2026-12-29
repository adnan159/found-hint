import { useId } from "react";
import { __ } from "@wordpress/i18n";
import { cn } from "cn";
import { BADGES, pill } from "../styles";
import OptionCard from "../shared/OptionCard";

/**
 * Where the branch's page comes from: FoundHint creates it, or it is
 * already on the site.
 *
 * @param {Object}   props
 * @param {?string}  props.mode   `create`, `existing`, or null.
 * @param {string}   props.path   The page FoundHint makes, or would make.
 * @param {Function} props.onMode
 */
export function PageModePicker({ mode, path, onMode }) {
  const id = useId();

  return (
    <div
      role="radiogroup"
      aria-label={__("Location page", "foundhint-local-seo")}
      className="fhint:grid fhint:grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] fhint:gap-2"
    >
      {[
        [
          "create",
          __("Create location page", "foundhint-local-seo"),
          __(
            "FoundHint creates the page with this branch's address, hours and map, and adds the schema to it.",
            "foundhint-local-seo",
          ),
        ],
        [
          "existing",
          __("Use an existing page", "foundhint-local-seo"),
          __(
            "Pick a page you already have for this branch.",
            "foundhint-local-seo",
          ),
        ],
      ].map(([key, text, body]) => (
        <OptionCard
          key={key}
          name={`${id}-page`}
          checked={mode === key}
          onPick={() => onMode(key)}
          title={text}
          tag={
            key === "create" ? (
              <span className={cn(pill, BADGES.recommended)}>
                {__("Recommended", "foundhint-local-seo")}
              </span>
            ) : null
          }
          detail={key === "create" ? path : ""}
          body={body}
        />
      ))}
    </div>
  );
}

export default PageModePicker;
