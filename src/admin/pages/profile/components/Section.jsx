import { __ } from "@wordpress/i18n";
import { cn } from "cn";
import {
  dialogButton,
  panel,
  panelHeader,
  panelTitle,
  primaryAction,
} from "@/lib/panelStyles";
import { chip, tagTones } from "../styles";

/**
 * The card inside one tab of the profile.
 *
 * A heading with the section's count beside it, the fields, and — for a
 * section that is saved — a footer with its own Save button. The footer says
 * where the section stands in words as well as colour: changed, saving,
 * saved, or refused.
 *
 * A section with no `onSave` (photos, which are stored as they are added)
 * has no footer at all.
 */
const SAVE_STATES = {
  dirty: {
    tone: "fhint:text-foreground",
    label: () => __("Unsaved changes.", "foundhint-local-seo"),
  },
  saving: {
    tone: "fhint:text-muted-strong",
    label: () => __("Saving…", "foundhint-local-seo"),
  },
  saved: {
    tone: "fhint:text-success",
    label: () => __("Saved.", "foundhint-local-seo"),
  },
  error: {
    tone: "fhint:text-destructive",
    label: () =>
      __("Not saved. Check the highlighted fields.", "foundhint-local-seo"),
  },
};

export function Section({
  id,
  icon: Icon,
  title,
  badge,
  badgeTone = "accent",
  state,
  saveLabel,
  onSave,
  onDiscard,
  disabled,
  children,
}) {
  const status = state ? SAVE_STATES[state] : null;
  const isSaving = state === "saving";
  const hasUnsavedChanges = state === "dirty" || state === "error";

  return (
    <section
      id={`profile-${id}`}
      aria-labelledby={`profile-${id}-title`}
      className={panel}
    >
      <div
        className={cn(
          panelHeader,
          "fhint:box-border fhint:min-h-16 fhint:py-2",
        )}
      >
        <span
          aria-hidden="true"
          className="fhint:grid fhint:size-5.5 fhint:flex-none fhint:place-items-center fhint:text-muted-strong"
        >
          <Icon className="fhint:size-4" />
        </span>
        <h2 id={`profile-${id}-title`} className={panelTitle}>
          {title}
        </h2>
        {badge ? (
          <span className={cn(chip, tagTones[badgeTone])}>{badge}</span>
        ) : null}
      </div>
      <div className="fhint:grid fhint:gap-5 fhint:p-5">{children}</div>
      {onSave ? (
        <div className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-3 fhint:border-t fhint:border-border fhint:px-5.5 fhint:py-3.5">
          <span
            aria-live="polite"
            className={cn(
              "fhint:min-w-0 fhint:flex-1 fhint:text-sm fhint:font-bold",
              status?.tone,
            )}
          >
            {status ? status.label() : ""}
          </span>
          {hasUnsavedChanges ? (
            <button
              type="button"
              onClick={onDiscard}
              disabled={disabled}
              className={dialogButton}
            >
              {__("Discard", "foundhint-local-seo")}
            </button>
          ) : null}
          <button
            type="button"
            onClick={onSave}
            disabled={disabled || isSaving || !hasUnsavedChanges}
            className={primaryAction}
          >
            {saveLabel}
          </button>
        </div>
      ) : null}
    </section>
  );
}

export default Section;
