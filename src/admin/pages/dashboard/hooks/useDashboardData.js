import useSelectedLocation from "@/hooks/useSelectedLocation";
import { useGetDashboardQuery } from "@/store/api/dashboardApi";
import { useGetGoogleQuery } from "@/store/api/googleApi";
import { useGetStartedState } from "./useGetStartedState";

/**
 * Everything the dashboard reads, and where the read stands.
 *
 * The dashboard is per location: the one chosen in the bar at the top of
 * every page, else the main location. Its figures come from one stored read
 * (`GET /dashboard`), which never contacts Google.
 *
 * @return {Object} `{ dashboard, google, showGetStarted, isLoading, isError,
 *                   isFetching, refetch, updatedAt }`.
 */
export function useDashboardData() {
  const { locationId, ready } = useSelectedLocation();

  // Refetched whenever the dashboard is opened: its figures depend on edits
  // made on other screens, and a cached copy would quietly go stale.
  const {
    currentData: dashboard,
    isFetching,
    isError,
    refetch,
    fulfilledTimeStamp,
  } = useGetDashboardQuery(locationId, {
    refetchOnMountOrArgChange: true,
    skip: !ready,
  });
  const { data: google } = useGetGoogleQuery();
  const { show: showGetStarted, isLoading: loadingGetStarted } =
    useGetStartedState();

  return {
    dashboard,
    google,
    showGetStarted,
    // Waits for the Get started decision too, so a fresh site never flashes
    // an empty dashboard before the introduction replaces it.
    isLoading:
      !ready || loadingGetStarted || (isFetching && !dashboard && !isError),
    isError: isError && !dashboard,
    isFetching,
    refetch,
    updatedAt: fulfilledTimeStamp ?? null,
  };
}

export default useDashboardData;
