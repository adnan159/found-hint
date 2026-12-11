import { useState } from "react";
import useSelectedLocation from "@/hooks/useSelectedLocation";
import { useGetActivityQuery } from "@/store/api/dashboardApi";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * One activity card's range and its report. Each card keeps its own range,
 * as in the design; both read the same server cache, so a change of range
 * never reaches Google.
 *
 * While a new range loads, the last report stays on screen (dimmed by the
 * card) instead of flashing to a placeholder.
 *
 * @param {string} initial The range to open on.
 * @return {Object} `{ report, isLoading, isFetching, isError, refetch,
 *                   range, setRange, dates }`.
 */
export function useActivity(initial = "30D") {
  const { locationId, ready } = useSelectedLocation();
  const [range, setRangeState] = useState(initial);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const customReady = ISO_DATE.test(from) && ISO_DATE.test(to) && from <= to;
  const { data, isLoading, isFetching, isError, refetch } = useGetActivityQuery(
    { locationId, range, from, to },
    { skip: !ready || (range === "custom" && !customReady) },
  );

  const setRange = (next) => {
    // Custom opens on the window last shown, so there is always something
    // sensible to edit rather than two empty date boxes.
    if (next === "custom" && data?.window) {
      setFrom((value) => value || data.window.from);
      setTo((value) => value || data.window.to);
    }

    setRangeState(next);
  };

  return {
    report: data ?? null,
    isLoading: !ready || isLoading,
    isFetching,
    isError,
    refetch,
    range,
    setRange,
    dates: {
      from,
      to,
      min: data?.earliest ?? "",
      max: data?.latest ?? "",
      onFrom: setFrom,
      onTo: setTo,
    },
  };
}

export default useActivity;
