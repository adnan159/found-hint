import { cn } from "cn";

const TONES = {
  ok: "fhint:border-success fhint:bg-success",
  warn: "fhint:border-warning-foreground fhint:bg-warning-foreground",
  bad: "fhint:border-destructive fhint:bg-destructive",
  quiet: "fhint:border-muted-foreground",
};

/**
 * A status: a dot, and the word for it, on every screen. The word carries
 * the meaning; colour only repeats it.
 *
 * @param {Object} props
 * @param {string} props.tone `ok`, `warn`, `bad` or `quiet`.
 * @param {import('react').ReactNode} props.children
 */
export function StatusDot({ tone, children }) {
  return (
    <span className="fhint:inline-flex fhint:items-baseline fhint:gap-1.5 fhint:text-sm">
      <span
        aria-hidden="true"
        className={cn(
          "fhint:size-2 fhint:flex-none fhint:rounded-full fhint:border",
          TONES[tone] ?? TONES.quiet,
        )}
      />
      {children}
    </span>
  );
}

export default StatusDot;
