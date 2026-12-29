import { __, sprintf } from "@wordpress/i18n";
import { select } from "../styles";

/**
 * The site's pages, to choose a branch's from; one another branch uses says
 * so.
 *
 * @param {Object}   props
 * @param {Object[]} props.pages
 * @param {number}   [props.value]
 * @param {Object}   props.usedBy   Post id → other branches using it.
 * @param {boolean}  props.invalid  None chosen, or it is shared.
 * @param {boolean}  props.busy
 * @param {Function} props.onChoose Receives a post id, or 0 for none.
 */
export function PageSelect({ pages, value, usedBy, invalid, busy, onChoose }) {
  return (
    <label className="fhint:grid fhint:gap-1.5">
      <span className="fhint:sr-only">
        {__("Existing page", "foundhint-local-seo")}
      </span>
      <select
        value={value ?? ""}
        disabled={busy}
        onChange={(event) => onChoose(Number(event.target.value) || 0)}
        className={select(invalid ? "missing" : "open")}
        aria-invalid={invalid ? true : undefined}
      >
        <option value="">{__("Choose a page", "foundhint-local-seo")}</option>
        {pages.map((option) => (
          <option key={option.id} value={option.id}>
            {usedBy[option.id]?.length
              ? sprintf(
                  /* translators: 1: page title, 2: its path, 3: branches using it. */
                  __("%1$s · %2$s (used by %3$s)", "foundhint-local-seo"),
                  option.title,
                  option.path,
                  usedBy[option.id].join(", "),
                )
              : `${option.title} · ${option.path}`}
          </option>
        ))}
      </select>
    </label>
  );
}

export default PageSelect;
