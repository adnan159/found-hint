import { cn } from "cn";
import { muted, panel } from "../styles";

/**
 * The card that says whether the open tab is on or off, with the button that
 * changes it on the right. `OnBar` and `OffPanel` both draw this, so turning
 * a tab on or off changes the words and the button, not the layout.
 *
 * @param {Object} props
 * @param {import('react').ElementType} props.icon
 * @param {string} props.iconClassName The icon's colour.
 * @param {import('react').ReactNode} props.title
 * @param {import('react').ReactNode} props.children The text under the title.
 * @param {import('react').ReactNode} [props.links]  Text links under that.
 * @param {import('react').ReactNode} [props.action] The button.
 */
export function StatusBar({
  icon: Icon,
  iconClassName,
  title,
  children,
  links,
  action,
  ...props
}) {
  return (
    <section
      className={cn(
        panel,
        "fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-x-4 fhint:gap-y-3 fhint:px-5 fhint:py-3",
      )}
      {...props}
    >
      <Icon
        aria-hidden="true"
        className={cn("fhint:size-5 fhint:flex-none", iconClassName)}
      />
      <div className="fhint:grid fhint:min-w-0 fhint:flex-[1_1_260px] fhint:gap-0.5">
        {title}
        <span className={muted}>{children}</span>
        {links ? (
          <span className="fhint:mt-1 fhint:flex fhint:flex-wrap fhint:gap-4">
            {links}
          </span>
        ) : null}
      </div>
      {action}
    </section>
  );
}

export default StatusBar;
