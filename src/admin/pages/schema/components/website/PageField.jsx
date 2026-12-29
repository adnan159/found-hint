import { useId, useRef } from "react";
import { __, sprintf } from "@wordpress/i18n";
import { cn } from "cn";
import { dialogButton, fieldError, muted, select } from "../styles";

/**
 * The page an About or Contact row is added to.
 *
 * @param {Object}   props
 * @param {string}   props.label    The row: "About page".
 * @param {Object[]} props.pages
 * @param {number}   props.value    A post id, or 0.
 * @param {boolean}  props.on       The row is switched on.
 * @param {boolean}  props.found    FoundHint found the page; not saved yet.
 * @param {string}   [props.error]
 * @param {boolean}  props.saving
 * @param {Function} props.onChange Receives a post id, or 0 for none.
 * @param {Function} props.onConfirm Save the page found; resolves to success.
 */
export function PageField({
  label,
  pages,
  value,
  on,
  found,
  error,
  saving,
  onChange,
  onConfirm,
}) {
  const id = useId();
  const field = useRef(null);

  // The button goes once the page is saved: focus moves to the dropdown.
  const confirm = async () => {
    if (await onConfirm()) {
      field.current?.focus();
    }
  };

  return (
    <span className="fhint:grid fhint:gap-1.5">
      <select
        ref={field}
        value={value || ""}
        disabled={!on}
        onChange={(event) => onChange(Number(event.target.value) || 0)}
        aria-label={sprintf(
          /* translators: %s: e.g. "About page". */
          __("Page for %s", "foundhint-local-seo"),
          label,
        )}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || found ? `${id}-note` : undefined}
        className={select(error ? "missing" : on ? "open" : "locked")}
      >
        <option value="">{__("Choose a page", "foundhint-local-seo")}</option>
        {pages.map((page) => (
          <option key={page.id} value={page.id}>
            {page.title}
          </option>
        ))}
      </select>
      {error ? (
        <span id={`${id}-note`} role="alert" className={fieldError}>
          {error}
        </span>
      ) : found ? (
        <span id={`${id}-note`} className={muted}>
          {__("Found by its address.", "foundhint-local-seo")}
        </span>
      ) : null}
      {found ? (
        <button
          type="button"
          onClick={confirm}
          disabled={saving}
          className={cn(dialogButton, "fhint:justify-self-start")}
        >
          {__("Use This Page", "foundhint-local-seo")}
          <span className="fhint:sr-only">{` (${label})`}</span>
        </button>
      ) : null}
    </span>
  );
}

export default PageField;
