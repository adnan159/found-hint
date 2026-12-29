import CardSkeleton from "@/components/CardSkeleton";
import DashboardHeader from "./DashboardHeader";

/**
 * The dashboard while it decides what to show: the title bar, then
 * placeholders the shape of the cards.
 */
export function DashboardSkeleton() {
  return (
    <>
      <DashboardHeader isLoading />
      <CardSkeleton cards={[2, 5]} />
    </>
  );
}

export default DashboardSkeleton;
