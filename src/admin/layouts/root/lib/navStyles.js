import { cn } from "cn";

// Size, weight and padding are the same for every row, active or not: a row
// that grows when it is chosen pushes the ones below it and the list jumps.
const ROW_FRAME =
  "fhint:flex fhint:w-full fhint:items-center fhint:border-b fhint:border-b-sidebar-border fhint:border-l-3";

/** The link inside a row. Its padding also centres the icon when collapsed. */
export const ROW_LINK =
  "fhint:flex fhint:min-h-10.5 fhint:min-w-0 fhint:flex-1 fhint:items-center fhint:gap-2.5 fhint:px-3.5 fhint:py-2 fhint:text-left fhint:text-[12.5px] fhint:font-extrabold fhint:tracking-[0.02em] fhint:text-inherit fhint:uppercase fhint:no-underline";

export const SUB_ROW =
  "fhint:flex fhint:w-full fhint:cursor-pointer fhint:items-center fhint:gap-2.5 fhint:border-l-3 fhint:border-l-transparent fhint:py-2.25 fhint:pr-3.5 fhint:pl-6 fhint:text-left fhint:text-sm fhint:font-medium fhint:text-sidebar-sub-foreground fhint:no-underline fhint:hover:bg-muted";

export const rowClasses = (isActive) =>
  cn(
    ROW_FRAME,
    isActive
      ? "fhint:border-l-sidebar-primary fhint:bg-sidebar-accent fhint:text-sidebar-accent-foreground"
      : "fhint:border-l-transparent fhint:text-sidebar-foreground fhint:hover:bg-muted",
  );
