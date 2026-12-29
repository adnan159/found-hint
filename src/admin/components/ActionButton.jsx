import { cloneElement } from "react";
import { cn } from "cn";
import { dialogButton, primaryAction } from "@/lib/panelStyles";

/**
 * A card's button: the filled main action, or the bordered `outline` one.
 * The same square button on every screen; the title bar's are pills
 * (`location-bar/styles`).
 *
 * @param {Object}  props
 * @param {string}  [props.variant="primary"] `primary` or `outline`.
 * @param {Object}  [props.render] A link element to draw as the button.
 */
export function ActionButton({
  variant = "primary",
  render,
  className,
  children,
  ...props
}) {
  const outline = variant === "outline";
  const look = cn(
    outline ? dialogButton : primaryAction,
    // `!`: WordPress turns every link blue on hover.
    render &&
      (outline
        ? "fhint:text-foreground! fhint:no-underline"
        : "fhint:text-primary-foreground! fhint:no-underline"),
    className,
  );

  return render ? (
    cloneElement(render, { ...props, className: look }, children)
  ) : (
    <button type="button" {...props} className={look}>
      {children}
    </button>
  );
}

export default ActionButton;
