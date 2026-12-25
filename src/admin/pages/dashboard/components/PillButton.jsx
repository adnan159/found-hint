import { cn } from "cn";
import { Button } from "@/components/ui/button";

/**
 * The dashboard's rounded button: "Refresh", "Edit Profile", "All Reviews".
 * As tall as the range pickers beside it. `Button` trims the padding on an
 * icon's side and draws the icon larger than the text; here both sides are
 * padded the same and the icon is the text's size.
 *
 * @param {Object} props `Button`'s own; `variant` is "outline" (the default)
 *                       or "default", the filled one.
 */
export function PillButton({ variant = "outline", className, ...props }) {
  return (
    <Button
      variant={variant}
      className={cn(
        "fhint:h-8.5 fhint:gap-1.5 fhint:rounded-full fhint:px-3.5 fhint:has-data-[icon=inline-end]:pr-3.5 fhint:has-data-[icon=inline-start]:pl-3.5 fhint:[&_svg:not([class*=size-])]:size-3.5",
        // `!`: WordPress turns every link blue on hover, and some are links.
        variant === "outline"
          ? "fhint:text-foreground!"
          : "fhint:text-primary-foreground!",
        className,
      )}
      {...props}
    />
  );
}

export default PillButton;
