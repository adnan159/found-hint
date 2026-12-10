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

    // The To-do card's tasks, written from stored data. Whatever fixes a
    // task — a profile save, a reply, a post — refreshes the list.
    getTasks: builder.query({
      query: (locationId = 0) =>
        withQuery("/dashboard/tasks", { location_id: locationId }),
      transformResponse: (response) => response?.data ?? [],
      providesTags: ["Tasks", "Business", "Location", "Reviews", "Posts"],
    }),

    // Snooze (1 or 7 days) or dismiss a task, for the current user only.
    // Hidden at once; the list is read again afterwards.
    updateTask: builder.mutation({
      query: ({ id, action, days }) => ({
        url: "/dashboard/tasks",
        method: "POST",
        body: { id, action, ...(action === "snooze" ? { days } : {}) },
      }),
      async onQueryStarted(
        { id, locationId = 0 },
        { dispatch, queryFulfilled },
      ) {
        const patch = dispatch(
          dashboardApi.util.updateQueryData("getTasks", locationId, (tasks) =>
            tasks.filter((task) => task.id !== id),
          ),
        );

        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
      invalidatesTags: ["Tasks"],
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
  useGetTasksQuery,
  useUpdateTaskMutation,
  useRefreshActivityMutation,
} = dashboardApi;
