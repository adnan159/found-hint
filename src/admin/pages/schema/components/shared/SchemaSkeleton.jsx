import { __ } from "@wordpress/i18n";
import { cn } from "cn";
import { Skeleton } from "@/components/ui/skeleton";
import { panel } from "../styles";
import PreviewSkeleton from "./PreviewSkeleton";

const BAR = "fhint:rounded-none fhint:motion-reduce:animate-none";

/** A card's title bar to come: icon, title and a line under it. */
function Head() {
  return (
    <div className="fhint:flex fhint:items-center fhint:gap-3 fhint:border-b-2 fhint:border-b-border fhint:px-5.5 fhint:py-4.5">
      <Skeleton className={cn(BAR, "fhint:size-5.5 fhint:flex-none")} />
      <span className="fhint:grid fhint:flex-1 fhint:gap-2">
        <Skeleton
          className={cn(BAR, "fhint:h-4 fhint:w-36 fhint:max-w-full")}
        />
        <Skeleton
          className={cn(BAR, "fhint:h-3 fhint:w-64 fhint:max-w-full")}
        />
      </span>
    </div>
  );
}

/** A card of fields, two to a row. */
function FieldsCard({ fields }) {
  return (
    <div className={panel}>
      <Head />
      <div className="fhint:grid fhint:gap-x-4 fhint:gap-y-5 fhint:p-5 fhint:sm:grid-cols-2">
        {Array.from({ length: fields }, (_, index) => (
          <span key={index} className="fhint:grid fhint:gap-2">
            <Skeleton className={cn(BAR, "fhint:h-3.5 fhint:w-28")} />
            <Skeleton className={cn(BAR, "fhint:h-10.5 fhint:w-full")} />
          </span>
        ))}
      </div>
    </div>
  );
}

/** A card of rows: a name and its details, and a control on the right. */
function ListCard() {
  return (
    <div className={panel}>
      <Head />
      {[0, 1, 2, 3].map((row) => (
        <div
          key={row}
          className="fhint:flex fhint:items-center fhint:justify-between fhint:gap-4 fhint:border-b fhint:border-b-border fhint:px-5.5 fhint:py-4 fhint:last:border-b-0"
        >
          <span className="fhint:grid fhint:flex-1 fhint:gap-2">
            <Skeleton className={cn(BAR, "fhint:h-3.5 fhint:w-40")} />
            <Skeleton
              className={cn(BAR, "fhint:h-3 fhint:w-72 fhint:max-w-full")}
            />
          </span>
          <Skeleton className={cn(BAR, "fhint:h-5 fhint:w-16")} />
        </div>
      ))}
    </div>
  );
}

/**
 * A Schema tab while it loads, in the shape of what is coming, so nothing
 * jumps when it arrives.
 *
 * @param {Object} props
 * @param {string} props.shape `form`: cards of fields beside the preview;
 *                             `fields`: only those cards; `list`: rows.
 */
export function SchemaSkeleton({ shape = "form" }) {
  return (
    <div className="fhint:@container fhint:min-w-0">
      <span role="status" className="fhint:sr-only">
        {__("Loading…", "foundhint-local-seo")}
      </span>
      <div
        aria-hidden="true"
        className={cn(
          "fhint:grid fhint:items-start fhint:gap-4",
          shape === "form" &&
            "fhint:@4xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] fhint:2xl:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]",
        )}
      >
        {shape === "list" ? (
          <ListCard />
        ) : (
          <div className="fhint:grid fhint:gap-4">
            <FieldsCard fields={4} />
            <FieldsCard fields={2} />
          </div>
        )}
        {shape === "form" ? (
          <div className="fhint:border fhint:border-border fhint:bg-[#1d1b1a] fhint:py-4">
            <PreviewSkeleton />
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default SchemaSkeleton;
