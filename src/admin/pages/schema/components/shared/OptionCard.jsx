import { cn } from "cn";
import { card, muted } from "../styles";

/**
 * One choice of a radio group, drawn like the "Add schema to" cards.
 *
 * @param {Object}   props
 * @param {string}   props.name     The group's name.
 * @param {boolean}  props.checked
 * @param {boolean}  [props.disabled]
 * @param {Function} props.onPick
 * @param {string}   props.title
 * @param {import('react').ReactNode} [props.tag]    Beside the title.
 * @param {string}   [props.detail] A line of its own, such as a path.
 * @param {string}   [props.body]
 */
export function OptionCard({
  name,
  checked,
  disabled = false,
  onPick,
  title,
  tag,
  detail,
  body,
}) {
  return (
    <label className={cn(card(checked), disabled && "fhint:cursor-default")}>
      <input
        type="radio"
        name={name}
        checked={checked}
        disabled={disabled}
        onChange={onPick}
        // WordPress pulls every admin radio up 4px; 1px down sets it level
        // with the title's 20px line.
        className="fhint:m-0! fhint:mt-px! fhint:flex-none fhint:accent-primary"
      />
      <span className="fhint:grid fhint:min-w-0 fhint:gap-0.5">
        <span className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-1.5">
          <strong className="fhint:text-sm fhint:leading-5">{title}</strong>
          {tag}
        </span>
        {detail ? (
          <span className="fhint:text-sm fhint:break-all">{detail}</span>
        ) : null}
        {body ? <span className={muted}>{body}</span> : null}
      </span>
    </label>
  );
}

export default OptionCard;
