import { Skeleton } from "@/components/ui/skeleton";
import DashboardHeader from "./DashboardHeader";

/**
 * The dashboard while it decides what to show: the title bar, then
 * placeholders the shape of the cards.
 */
export function DashboardSkeleton() {
  return (
    <>
      <DashboardHeader isLoading />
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
