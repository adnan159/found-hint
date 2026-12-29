import { cn } from "cn";
import { selectLook } from "@/lib/fieldStyles";
import { errorText, help, input, label } from "@/pages/profile/styles";

/** A label, its control, and the error or the help under it. */
function Frame({ id, title, icon, hint, error, className, children }) {
  return (
    <div
      className={cn(
        "fhint:grid fhint:min-w-0 fhint:content-start fhint:gap-1.5",
        className,
      )}
    >
      <label
        htmlFor={id}
        className={cn(label, "fhint:flex fhint:items-center fhint:gap-2")}
      >
        {icon}
        {title}
      </label>
      {children}
      {error ? (
        <span id={`${id}-note`} role="alert" className={errorText}>
          {error}
        </span>
      ) : hint ? (
        <span id={`${id}-note`} className={help}>
          {hint}
        </span>
      ) : null}
    </div>
  );
}

const described = ({ id, hint, error }) => ({
  id,
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error || hint ? `${id}-note` : undefined,
});

/**
 * A labelled text field. Anything else is passed to the input.
 *
 * @param {Object} props
 * @param {string} props.id
 * @param {string} props.title  The label.
 * @param {*}      [props.icon] Before the label.
 * @param {string} [props.hint] Help under the field.
 * @param {string} [props.error] Shown instead of the help.
 * @param {number} [props.rows] Draws a textarea.
 */
export function TextField({
  id,
  title,
  icon,
  hint,
  error,
  className,
  ...props
}) {
  const Control = props.rows ? "textarea" : "input";

  return (
    <Frame {...{ id, title, icon, hint, error, className }}>
      <Control
        {...props}
        {...described({ id, hint, error })}
        className={input}
      />
    </Frame>
  );
}

/** A labelled dropdown. `options` are plain values, shown as they are. */
export function SelectField({
  id,
  title,
  hint,
  error,
  className,
  placeholder,
  options,
  ...props
}) {
  return (
    <Frame {...{ id, title, hint, error, className }}>
      <select
        {...props}
        {...described({ id, hint, error })}
        className={cn(input, selectLook)}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </Frame>
  );
}
