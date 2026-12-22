import { useState } from "react";
import useSelectedLocation from "@/hooks/useSelectedLocation";
import {
  useGetDashboardQuery,
  useRefreshActivityMutation,
} from "@/store/api/dashboardApi";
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
 *                   isRefreshing, refetch, refresh, updatedAt }`.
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
  const [refreshActivity] = useRefreshActivityMutation();
  // Only a pressed Refresh is announced. The re-read on opening the page
  // stays quiet, or every visit would say "Updating…".
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Re-read the stored figures, and ask the server to read Google's
  // activity again — it does so at most once an hour per listing.
  const refresh = async () => {
    setIsRefreshing(true);

    try {
      await Promise.all([
        refetch(),
        google?.status === "connected" ? refreshActivity({ locationId }) : null,
      ]);
    } finally {
      setIsRefreshing(false);
    }
  };

  return {
    dashboard,
    google,
    showGetStarted,
    // Waits for the Get started decision too, so a fresh site never flashes
    // an empty dashboard before the introduction replaces it.
    isLoading:
      !ready || loadingGetStarted || (isFetching && !dashboard && !isError),
    isError: isError && !dashboard,
    isRefreshing,
    refetch,
    refresh,
    updatedAt: fulfilledTimeStamp ?? null,
  };
}

export default useDashboardData;
