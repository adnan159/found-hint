import { cn } from "cn";
import { focus } from "@/pages/profile/styles";

// The header's pill buttons. Rounded, unlike the square controls inside the
// sections — that is the design's own distinction between the bar that says
// which business this is and the form that edits it.
export const pillButton = cn(
  "fhint:inline-flex fhint:h-8.5 fhint:cursor-pointer fhint:items-center fhint:gap-2 fhint:rounded-full fhint:border fhint:border-border fhint:bg-card fhint:px-4 fhint:text-sm fhint:font-bold fhint:whitespace-nowrap fhint:text-foreground fhint:no-underline fhint:hover:bg-muted fhint:disabled:cursor-not-allowed fhint:disabled:text-muted-foreground",
  // A tight line box so the label centres on the icon; the icon keeps its
  // place and only the text moves.
  "fhint:leading-none",
  focus,
);

// The pill, for a link: keeps its colour against WordPress's blue link hover.
export const pillLink = cn(pillButton, "fhint:text-foreground!");

/** The bar's one main action: New Post, Send to Google. */
export const primaryPill = cn(
  pillButton,
  "fhint:border-primary fhint:bg-primary fhint:text-primary-foreground! fhint:hover:bg-primary/90 fhint:disabled:border-border fhint:disabled:bg-border fhint:disabled:text-muted-foreground!",
);
