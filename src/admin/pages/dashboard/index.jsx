import { __ } from "@wordpress/i18n";
import PageHeader from "@/components/PageHeader";
import AuditComingSoon from "./components/AuditComingSoon";
import DashboardSkeleton from "./components/DashboardSkeleton";
import GetStarted from "./components/GetStarted";
import HeaderRow from "./components/HeaderRow";
import CompletenessCard from "./components/completeness/CompletenessCard";
import ReviewsCard from "./components/reviews/ReviewsCard";
import useDashboardData from "./hooks/useDashboardData";

/**
 * The dashboard, rebuilt to the "FoundHint Dashboard" design in phases — see
 * docs/DASHBOARD-PLAN.md. Phase 1: the header row, profile completeness, the
 * reviews card and the audit's "coming soon" card.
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
    isFetching,
    refetch,
    updatedAt,
  } = useDashboardData();

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  // A fresh site has nothing to summarise, so the introduction is the
  // screen. Once a business is saved this renders the dashboard instead.
  if (showGetStarted) {
    return <GetStarted />;
  }

  const cardState = { isLoading: false, isError, onRetry: refetch };

  return (
    <>
      <PageHeader title={__("Dashboard", "foundhint-local-seo")} />

      <HeaderRow
        google={google}
        updatedAt={updatedAt}
        isFetching={isFetching}
        onRefresh={refetch}
      />

      <div className="fhint:grid fhint:items-start fhint:gap-4 fhint:lg:grid-cols-2">
        <CompletenessCard
          completeness={dashboard?.completeness}
          {...cardState}
        />
        <ReviewsCard reviews={dashboard?.reviews} {...cardState} />
      </div>

      <div className="fhint:grid fhint:items-start fhint:gap-4 fhint:lg:grid-cols-3">
        <AuditComingSoon />
      </div>
    </>
  );
}
