import { select } from "../styles";

/**
 * A field answered from a short list.
 *
 * @param {Object}     props
 * @param {string[][]} props.options    `[value, label]` pairs.
 * @param {string}     props.emptyLabel The "nothing chosen" option.
 */
export function FieldSelect({
  id,
  value,
  options,
  emptyLabel,
  status,
  invalid,
  describedBy,
  onChange,
}) {
  return (
    <select
      id={id}
      value={value ?? ""}
      disabled={status.readOnly}
      onChange={(event) => onChange(event.target.value)}
      aria-invalid={invalid}
      aria-describedby={describedBy}
      className={select(status.tone)}
    >
      <option value="">{emptyLabel}</option>
      {options.map(([key, text]) => (
        <option key={key} value={key}>
          {text}
        </option>
      ))}
    </select>
  );
}

export default FieldSelect;
