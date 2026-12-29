import { cn } from "cn";
import Hint from "@/components/Hint";
import { BADGES, label as labelStyle, pill } from "../../styles";
import FieldError from "./FieldError";

/**
 * One field of the service editor: its label and tags, the control, and the
 * server's error under it.
 *
 * @param {Object}   props
 * @param {string}   props.id       The control's id.
 * @param {string}   props.label
 * @param {Array[]}  [props.badges] `[BADGES key, word]` for each tag.
 * @param {string}   [props.hint]   More on the field, behind an icon.
 * @param {import('react').ReactNode} [props.aside] At the label's right end.
 * @param {string|string[]} [props.error] Its element's id is `${id}-error`.
 * @param {string}   [props.className]
 * @param {import('react').ReactNode} props.children
 */
export function EditorField({
  id,
  label,
  badges = [],
  hint,
  aside,
  error,
  className,
  children,
}) {
  return (
    <div
      className={cn("fhint:grid fhint:content-start fhint:gap-1.5", className)}
    >
      <span className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-1.5">
        <label htmlFor={id} className={labelStyle}>
          {label}
        </label>
        {badges.map(([tone, word]) => (
          <span key={tone} className={cn(pill, BADGES[tone])}>
            {word}
          </span>
        ))}
        {hint ? <Hint about={label} text={hint} /> : null}
        {aside ? <span className="fhint:ml-auto">{aside}</span> : null}
      </span>
      {children}
      <FieldError id={`${id}-error`} messages={error} />
    </div>
  );
}

export default EditorField;
