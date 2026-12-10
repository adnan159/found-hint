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
  }),
});

export const { useGetDashboardQuery } = dashboardApi;
