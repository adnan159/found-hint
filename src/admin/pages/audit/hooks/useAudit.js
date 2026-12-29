import { useRef, useState } from "react";
import { __ } from "@wordpress/i18n";
import { toast } from "sonner";
import useSelectedLocation from "@/hooks/useSelectedLocation";
import {
  useFixIssueMutation,
  useGetAuditQuery,
  useRunAuditMutation,
  useUpdateIssueMutation,
} from "@/store/api/auditsApi";

/**
 * The stored audit of the location in the bar at the top, and what can be
 * done about it: run it again, fix a finding, ignore one, bring it back.
 */
export default function useAudit() {
  const { locationId, ready } = useSelectedLocation();
  const {
    currentData: data,
    isFetching,
    error,
    refetch,
  } = useGetAuditQuery(locationId, { skip: !ready });
  const [runAudit, runState] = useRunAuditMutation();
  const [fixIssue] = useFixIssueMutation();
  const [updateIssue] = useUpdateIssueMutation();

  // Which row is working, rather than whether *a* row is: the mutation's own
  // isLoading cannot say which of twenty buttons was pressed.
  const [busyId, setBusyId] = useState(null);

  // A finding acted on leaves its list, and its button with it: focus goes
  // to the findings instead of being lost.
  const findingsRef = useRef(null);

  const onRun = async () => {
    try {
      await runAudit(locationId).unwrap();
      toast.success(__("Audit finished.", "foundhint-local-seo"));
    } catch {
      // Shown on the page.
    }
  };

  const act = async (id, action, done, failed) => {
    setBusyId(id);

    try {
      const result = await action().unwrap();

      toast.success(done(result));
      findingsRef.current?.focus();
    } catch {
      toast.error(failed);
    } finally {
      setBusyId(null);
    }
  };

  const setStatus = (id, status, done) =>
    act(
      id,
      () => updateIssue({ id, status }),
      () => done,
      __("Could not update that.", "foundhint-local-seo"),
    );

  const issues = data?.issues ?? [];

  return {
    ready,
    loading: !ready || (isFetching && !data),
    error,
    refetch,
    audit: data?.audit ?? null,
    stale: Boolean(data?.stale),
    history: data?.history ?? [],
    passes: data?.passes ?? [],
    open: issues.filter((issue) => issue.status === "open"),
    ignored: issues.filter((issue) => issue.status === "ignored"),
    running: runState.isLoading,
    runError: runState.error,
    onRun,
    busyId,
    findingsRef,
    onFix: (id) =>
      act(
        id,
        () => fixIssue(id),
        (result) =>
          result?.fix?.changed
            ? __(
                "Fixed, and the score has been recalculated.",
                "foundhint-local-seo",
              )
            : __("There was nothing left to change.", "foundhint-local-seo"),
        __("That could not be fixed automatically.", "foundhint-local-seo"),
      ),
    onIgnore: (id) =>
      setStatus(id, "ignored", __("Ignored.", "foundhint-local-seo")),
    onRestore: (id) =>
      setStatus(
        id,
        "open",
        __("Back in the list to fix.", "foundhint-local-seo"),
      ),
  };
}
