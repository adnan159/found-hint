import { __ } from "@wordpress/i18n";
import { cn } from "cn";
import { badgeTone } from "../../lib/field";
import { badgeLabel, fieldLabel } from "../../lib/schema";
import { BADGES, label, linkAction, pill } from "../styles";

/**
 * The line above a field: its label, its badges (requirement, From Google
 * / Edited here) and the Edit ↔ Use Google's value action.
 */
export function FieldHeader({
  id,
  field,
  scope,
  status,
  visitMode,
  onEdit,
  onReset,
}) {
  const name = fieldLabel(field.key, scope);
  const requirement = badgeLabel(field.badge, visitMode);

  return (
    // At the foot of its row: beside a label that wraps, it stays on its input.
    <div className="fhint:flex fhint:items-end fhint:gap-2 fhint:self-end">
      <span className="fhint:flex fhint:min-w-0 fhint:flex-1 fhint:flex-wrap fhint:items-center fhint:gap-x-2 fhint:gap-y-1">
        {/* The hours are a list, not a control: nothing to point at. */}
        <label
          htmlFor={field.input === "hours" ? undefined : id}
          className={label}
        >
          {name}
        </label>
        {requirement ? (
          <span
            className={cn(
              pill,
              "fhint:max-w-full fhint:whitespace-normal",
              BADGES[badgeTone(field.badge, visitMode)],
            )}
          >
            {requirement}
          </span>
        ) : null}
        {status.fromGoogle && !status.edited ? (
          <span className={cn(pill, BADGES.google)}>
            {__("From Google", "foundhint-local-seo")}
          </span>
        ) : null}
        {status.edited && field.gbp ? (
          <span className={cn(pill, BADGES.edited)}>
            {__("Edited here", "foundhint-local-seo")}
          </span>
        ) : null}
      </span>
      {status.canSwitch ? (
        <button
          type="button"
          onClick={status.edited ? onReset : onEdit}
          className={cn(linkAction, "fhint:flex-none")}
        >
          {status.edited ? (
            __("Use Google's Value", "foundhint-local-seo")
          ) : (
            <>
              {__("Edit", "foundhint-local-seo")}
              <span className="fhint:sr-only">{` ${name}`}</span>
            </>
          )}
        </button>
      ) : null}
    </div>
  );
}

export default FieldHeader;
