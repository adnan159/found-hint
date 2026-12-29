import { cn } from "cn";
import { help } from "@/pages/profile/styles";

/** A card with nothing to list yet: one line saying what comes first. */
export function CardNote({ children }) {
  return (
    <p
      className={cn(
        help,
        "fhint:m-0 fhint:max-w-[80ch] fhint:px-5.5 fhint:py-5",
      )}
    >
      {children}
    </p>
  );
}

export default CardNote;
