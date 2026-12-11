import { __ } from "@wordpress/i18n";
import { Skeleton } from "@/components/ui/skeleton";
import PageHeader from "@/components/PageHeader";

/**
 * The dashboard while it decides what to show: the page heading, then
 * placeholders the shape of the header row and the cards.
 */
export function DashboardSkeleton() {
  return (
    <>
      <PageHeader title={__("Dashboard", "foundhint-local-seo")} />
      <Skeleton className="fhint:h-9 fhint:w-full" />
      <div className="fhint:grid fhint:gap-4 fhint:lg:grid-cols-2">
        <Skeleton className="fhint:h-96 fhint:w-full" />
        <Skeleton className="fhint:h-96 fhint:w-full" />
      </div>
      <div className="fhint:grid fhint:gap-4 fhint:lg:grid-cols-3">
        <Skeleton className="fhint:h-32 fhint:w-full" />
      </div>
    </>
  );
}

export default DashboardSkeleton;
