import { isGoogleLinked } from "@/lib/google";
import { useGetBusinessQuery } from "@/store/api/businessApi";
import { useGetGoogleQuery } from "@/store/api/googleApi";

/**
 * Whether the dashboard should be the first-run introduction instead.
 *
 * Decided *before* rendering: the dashboard needs to know whether to build a
 * screen of cards at all, and a component that hid itself would leave the
 * empty dashboard behind it.
 *
 * @return {{show: boolean, isLoading: boolean}} What to render.
 */
export function useGetStartedState() {
  const { data: google, isLoading: loadingGoogle } = useGetGoogleQuery();
  const { data: business, isLoading: loadingBusiness } = useGetBusinessQuery();

  return {
    isLoading: loadingGoogle || loadingBusiness,
    // Only on a fresh site: no Google account and no business saved yet.
    // Once either route has saved something, the dashboard has it to show.
    show: isGoogleLinked(google) === false && business?.exists === false,
  };
}

export default useGetStartedState;
