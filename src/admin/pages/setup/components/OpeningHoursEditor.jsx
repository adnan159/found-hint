import HoursDay from "./HoursDay";

/** The week, one row per day. The states a day has are in `lib/hours`. */
export function OpeningHoursEditor({ value, onChange, errors = {} }) {
  return (
    <div className="fhint:grid">
      {value.map((day, index) => (
        <HoursDay
          key={day.dayOfWeek}
          day={day}
          errors={errors}
          onChange={(patch) =>
            onChange(
              value.map((item, position) =>
                position === index ? { ...item, ...patch } : item,
              ),
            )
          }
        />
      ))}
    </div>
  );
}

export default OpeningHoursEditor;
