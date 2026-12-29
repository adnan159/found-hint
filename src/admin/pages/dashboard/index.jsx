import AuditComingSoon from "./components/AuditComingSoon";
import DashboardHeader from "./components/DashboardHeader";
import DashboardSkeleton from "./components/DashboardSkeleton";
import GetStarted from "./components/GetStarted";
import ActivityTrend from "./components/activity/ActivityTrend";
import CustomerActivity from "./components/activity/CustomerActivity";
import CompletenessCard from "./components/completeness/CompletenessCard";
import ReviewsCard from "./components/reviews/ReviewsCard";
import SearchTermsCard from "./components/searchterms/SearchTermsCard";
import TasksCard from "./components/tasks/TasksCard";
import useDashboardData from "./hooks/useDashboardData";

/**
 * The dashboard, rebuilt to the "FoundHint Dashboard" design in phases — see
 * docs/DASHBOARD-PLAN.md: the title bar, Customer activity and Activity
 * trend (Google's performance data), profile completeness, the reviews card,
 * top search terms, the to-do list and the audit's "coming soon" card.
 *
 * Cards only ever show real, stored data: a card with an invented number
 * would be indistinguishable from a real reading, and nobody would know not
 * to trust it. Each card shows its own error state with "Try again".
 */
export default function DashboardPage() {
  const {
    dashboard,
    google,
    showGetStarted,
    isLoading,
    isError,
    isRefreshing,
    refetch,
    refresh,
    updatedAt,
  } = useDashboardData();

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  // A fresh site has nothing to summarise, so the introduction is the
  // screen. Once a business is saved this renders the dashboard instead.
  if (showGetStarted) {
    return (
      <>
        <DashboardHeader isLoading />
        <GetStarted />
      </>
    );
  }

  const cardState = { isLoading: false, isError, onRetry: refetch };

  return (
    <>
      <DashboardHeader
        google={google}
        updatedAt={updatedAt}
        isRefreshing={isRefreshing}
        onRefresh={refresh}
      />

      <CustomerActivity />
      <ActivityTrend />

      {/* Two columns that stack on their own, so a short card leaves no gap
          beside a tall one. */}
      <div className="fhint:grid fhint:items-start fhint:gap-5 fhint:xl:grid-cols-2">
        <div className="fhint:grid fhint:min-w-0 fhint:gap-5">
          <CompletenessCard
            completeness={dashboard?.completeness}
            {...cardState}
          />
          <SearchTermsCard />
        </div>
        <div className="fhint:grid fhint:min-w-0 fhint:gap-5">
          <ReviewsCard reviews={dashboard?.reviews} {...cardState} />
          <TasksCard reply={dashboard?.reviews?.reply} />
          <AuditComingSoon />
        </div>
      </div>
    </>
  );
}
