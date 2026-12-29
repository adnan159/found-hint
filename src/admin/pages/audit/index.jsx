import { __ } from "@wordpress/i18n";
import CardSkeleton from "@/components/CardSkeleton";
import LoadError from "@/components/LoadError";
import NoticeBar from "@/components/NoticeBar";
import RequestError from "@/components/RequestError";
import ScreenTitleBar, { SyncButton } from "@/components/ScreenTitleBar";
import { dialogButton } from "@/lib/panelStyles";
import FindingsCard from "./components/FindingsCard";
import NoAudit from "./components/NoAudit";
import PassedCard from "./components/PassedCard";
import ScoreCard from "./components/ScoreCard";
import useAudit from "./hooks/useAudit";

/**
 * The audit.
 *
 * Everything here is read from the stored run. The score is never
 * recomputed to render this screen — if it has fallen behind the data, it
 * is shown **with a warning** rather than hidden or silently refreshed,
 * because a number that quietly changes while you look at it is worse than
 * one labelled out of date.
 *
 * Reading, running and changing findings live in `useAudit`; this component
 * only lays the screen out.
 */
export default function AuditPage() {
  const view = useAudit();
  const { audit, loading, error, running, onRun } = view;

  return (
    <>
      <ScreenTitleBar
        title={__("SEO audit", "foundhint-local-seo")}
        hint={__(
          "Checks how complete and consistent your local SEO is, scores it out of 100, and lists what to fix first. It checks what is saved here, and changes nothing by itself.",
          "foundhint-local-seo",
        )}
        ready={view.ready}
        actions={
          audit ? (
            <SyncButton
              onClick={onRun}
              syncing={running}
              label={__("Run Audit", "foundhint-local-seo")}
              busyLabel={__("Running…", "foundhint-local-seo")}
            />
          ) : null
        }
      />

      <RequestError
        error={view.runError}
        title={__("The audit did not run", "foundhint-local-seo")}
      />

      {loading ? (
        <CardSkeleton cards={[5, 4]} />
      ) : error ? (
        <LoadError
          error={error}
          title={__("The audit could not be loaded", "foundhint-local-seo")}
          onRetry={view.refetch}
        />
      ) : audit ? (
        <div className="fhint:grid fhint:gap-5">
          {view.stale ? (
            <NoticeBar
              action={
                <button
                  type="button"
                  onClick={onRun}
                  disabled={running}
                  className={dialogButton}
                >
                  {__("Run Audit Again", "foundhint-local-seo")}
                </button>
              }
            >
              {__(
                "Your details have changed since this audit ran, so the score below is out of date.",
                "foundhint-local-seo",
              )}
            </NoticeBar>
          ) : null}
          <ScoreCard audit={audit} history={view.history} />
          <FindingsCard view={view} />
          <PassedCard passes={view.passes} />
        </div>
      ) : (
        <NoAudit running={running} onRun={onRun} />
      )}
    </>
  );
}
