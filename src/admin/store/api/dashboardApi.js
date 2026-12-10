import { baseApi, withQuery } from "./baseApi";

/**
 * GET /dashboard.
 *
 * Read-only, and never measures or contacts Google: it reports the stored
 * audit, the profile checklist and the stored reviews. Tagged so that
 * whatever changes those figures — an audit, a profile save, a review
 * reply, a published post — refreshes the dashboard in place.
 */
export const dashboardApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDashboard: builder.query({
      // One location's figures; 0 (the default) is the main location's.
      query: (locationId = 0) =>
        locationId
          ? withQuery("/dashboard", { location_id: locationId })
          : "/dashboard",
      transformResponse: (response) => response?.data ?? null,
      providesTags: ["Audit", "Dashboard", "Reviews", "Posts"],
    }),

    // Customer activity and the activity trend, from Google's Business
    // Profile Performance API through the server's 12-hour cache. Reads
    // Google only when nothing is cached; changing range never does.
    getActivity: builder.query({
      query: ({ locationId = 0, range = "30D", from = "", to = "" }) =>
        withQuery("/dashboard/activity", {
          location_id: locationId,
          range,
          ...(range === "custom" ? { from, to } : {}),
        }),
      transformResponse: (response) => response?.data ?? null,
      providesTags: ["Activity"],
    }),

    // Top search terms for a period ("1", "2" or "3" months ending with
    // last month). The server keeps each month range for a day.
    getSearchTerms: builder.query({
      query: ({ locationId = 0, period = "1" }) =>
        withQuery("/dashboard/search-terms", {
          location_id: locationId,
          period,
        }),
      transformResponse: (response) => response?.data ?? null,
      providesTags: ["Activity"],
    }),

    // Read Google again (the server allows it once an hour).
    refreshActivity: builder.mutation({
      query: ({ locationId = 0 } = {}) => ({
        url: "/dashboard/activity/refresh",
        method: "POST",
        body: { location_id: locationId },
      }),
      transformResponse: (response) => response?.data ?? null,
      invalidatesTags: (result) => (result?.refreshed ? ["Activity"] : []),
    }),
  }),
});

export const {
  useGetDashboardQuery,
  useGetActivityQuery,
  useGetSearchTermsQuery,
  useRefreshActivityMutation,
} = dashboardApi;
