import { __ } from "@wordpress/i18n";

const input =
  "fhint:rounded-[10px] fhint:border fhint:border-input fhint:px-2.25 fhint:py-1.5 fhint:text-[13px]";

/**
 * The From / To dates for a custom range, right-aligned under the range
 * buttons as in the design. Kept inside what Google has (`min` / `max`);
 * the server clamps them too.
 *
 * @param {Object} props
 * @param {Object} props.dates `{ from, to, min, max, onFrom, onTo }`.
 */
export function CustomDates({ dates }) {
  return (
    <div className="fhint:flex fhint:flex-wrap fhint:items-center fhint:justify-end fhint:gap-2 fhint:text-[13px]">
      <label className="fhint:flex fhint:items-center fhint:gap-1.5">
        <span>{__("From", "foundhint-local-seo")}</span>
        <input
          type="date"
          value={dates.from}
          min={dates.min}
          max={dates.to || dates.max}
          onChange={(event) => dates.onFrom(event.target.value)}
          className={input}
        />
      </label>
      <label className="fhint:flex fhint:items-center fhint:gap-1.5">
        <span>{__("To", "foundhint-local-seo")}</span>
        <input
          type="date"
          value={dates.to}
          min={dates.from || dates.min}
          max={dates.max}
          onChange={(event) => dates.onTo(event.target.value)}
          className={input}
        />
      </label>
    </div>
  );
}

export default CustomDates;
