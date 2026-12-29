import { __ } from "@wordpress/i18n";
import { cn } from "cn";

// Each line's indent and length, like a short business's markup.
const LINES = [
  "fhint:w-3/5",
  "fhint:ml-4 fhint:w-1/2",
  "fhint:ml-4 fhint:w-2/5",
  "fhint:ml-4 fhint:w-3/4",
  "fhint:ml-4 fhint:w-1/3",
  "fhint:ml-8 fhint:w-1/2",
  "fhint:ml-8 fhint:w-2/5",
  "fhint:ml-8 fhint:w-1/3",
  "fhint:ml-4 fhint:w-3/5",
  "fhint:ml-4 fhint:w-1/4",
  "fhint:w-1/5",
];

/** The code panel while the first markup is built: lines of code to come. */
export function PreviewSkeleton() {
  return (
    <div role="status" className="fhint:px-4.5 fhint:py-1">
      <span className="fhint:sr-only">
        {__("Building the preview…", "foundhint-local-seo")}
      </span>
      <div
        aria-hidden="true"
        className="fhint:grid fhint:animate-pulse fhint:gap-3 fhint:motion-reduce:animate-none"
      >
        {LINES.map((line, index) => (
          <span
            key={index}
            className={cn("fhint:block fhint:h-2.5 fhint:bg-white/10", line)}
          />
        ))}
      </div>
    </div>
  );
}

export default PreviewSkeleton;
