import { __, sprintf } from "@wordpress/i18n";
import { cn } from "cn";
import { PlusIcon, XIcon } from "lucide-react";
import { selectLook } from "@/lib/fieldStyles";
import { errorText, quietButton, smallInput } from "@/pages/profile/styles";
import { DAY_MODES, modeItems } from "../lib/hours";

/** One day: its state, and its opening times while it is open. */
export function HoursDay({ day, errors, onChange }) {
  const prefix = `opening_hours.day_${day.dayOfWeek}`;
  const setPeriod = (index, patch) =>
    onChange({
      periods: day.periods.map((period, position) =>
        position === index ? { ...period, ...patch } : period,
      ),
    });

  const time = (index, key, name) => (
    <input
      type="time"
      value={day.periods[index][key]}
      onChange={(event) => setPeriod(index, { [key]: event.target.value })}
      aria-label={name}
      aria-invalid={
        errors[`${prefix}.period_${index}.${key}`] ? true : undefined
      }
      className={cn(smallInput, "fhint:w-32!")}
    />
  );

  return (
    <div className="fhint:flex fhint:flex-wrap fhint:items-start fhint:gap-x-3 fhint:gap-y-2 fhint:border-b fhint:border-b-border fhint:py-3 fhint:first:pt-0 fhint:last:border-b-0">
      <span className="fhint:w-28 fhint:flex-none fhint:pt-1.75 fhint:text-sm fhint:font-bold">
        {day.dayName}
      </span>
      <select
        value={day.mode}
        onChange={(event) => onChange({ mode: event.target.value })}
        aria-label={sprintf(
          /* translators: %s: day name. */
          __("Opening hours for %s", "foundhint-local-seo"),
          day.dayName,
        )}
        className={cn(smallInput, selectLook, "fhint:w-40!")}
      >
        {modeItems().map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>

      {day.mode === DAY_MODES.OPEN ? (
        <div className="fhint:grid fhint:justify-items-start fhint:gap-2">
          {day.periods.map((period, index) => {
            const message =
              errors[`${prefix}.period_${index}.open_time`] ||
              errors[`${prefix}.period_${index}.close_time`];

            return (
              <div
                key={index}
                className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-2"
              >
                {time(
                  index,
                  "open_time",
                  sprintf(
                    /* translators: %s: day name. */
                    __("Opens on %s", "foundhint-local-seo"),
                    day.dayName,
                  ),
                )}
                <span className="fhint:text-sm fhint:text-muted-strong">
                  {__("to", "foundhint-local-seo")}
                </span>
                {time(
                  index,
                  "close_time",
                  sprintf(
                    /* translators: %s: day name. */
                    __("Closes on %s", "foundhint-local-seo"),
                    day.dayName,
                  ),
                )}
                {day.periods.length > 1 ? (
                  <button
                    type="button"
                    aria-label={__("Remove this period", "foundhint-local-seo")}
                    onClick={() =>
                      onChange({
                        periods: day.periods.filter(
                          (item, position) => position !== index,
                        ),
                      })
                    }
                    className={quietButton}
                  >
                    <XIcon aria-hidden="true" className="fhint:size-3.5" />
                  </button>
                ) : null}
                {message ? (
                  <span role="alert" className={errorText}>
                    {message}
                  </span>
                ) : null}
              </div>
            );
          })}
          <button
            type="button"
            onClick={() =>
              onChange({
                periods: [
                  ...day.periods,
                  { open_time: "13:00", close_time: "18:00" },
                ],
              })
            }
            className={quietButton}
          >
            <PlusIcon aria-hidden="true" className="fhint:size-3.5" />
            {__("Split Shift", "foundhint-local-seo")}
          </button>
        </div>
      ) : null}

      {errors[prefix] ? (
        <span role="alert" className={cn(errorText, "fhint:w-full")}>
          {errors[prefix]}
        </span>
      ) : null}
    </div>
  );
}

export default HoursDay;
