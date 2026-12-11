import { __ } from "@wordpress/i18n";
import { cn } from "cn";
import useActivity from "../../hooks/useActivity";
import { SERIES } from "../../lib/activity";
import ActivityNotice from "./ActivityNotice";
import CustomDates from "./CustomDates";
import KpiCard from "./KpiCard";
import RangePicker from "./RangePicker";

/**
 * Customer activity: profile views, calls, direction requests and website
 * clicks for a range, each with the change against the period before. From
 * Google's Business Profile Performance API (server: `ActivityReport`).
 * Every window ends on the newest day Google has reported.
 */
export function CustomerActivity() {
  const activity = useActivity("30D");
  const { report } = activity;
  const ready = report?.state === "ready";

  return (
    <section
      aria-labelledby="fhint-activity-heading"
      aria-busy={activity.isFetching || undefined}
      className="fhint:grid fhint:gap-2.5"
    >
      <div className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-3">
        <h2
          id="fhint-activity-heading"
          className="fhint:m-0 fhint:text-[12px] fhint:font-bold fhint:tracking-widest fhint:text-muted-strong fhint:uppercase"
        >
          {__("Customer activity", "foundhint-local-seo")}
        </h2>
        {ready ? (
          <div className="fhint:ml-auto">
            <RangePicker
              label={__("Customer activity date range", "foundhint-local-seo")}
              value={activity.range}
              onChange={activity.setRange}
              custom
            />
          </div>
        ) : null}
      </div>

      {ready && activity.range === "custom" ? (
        <CustomDates dates={activity.dates} />
      ) : null}

      {activity.isError ? (
        <ActivityNotice
          report={{ state: "error" }}
          onRetry={activity.refetch}
        />
      ) : !activity.isLoading && report && !ready ? (
        <ActivityNotice report={report} onRetry={activity.refetch} />
      ) : (
        <div
          className={cn(
            "fhint:grid fhint:gap-3 fhint:[grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr))]",
            activity.isFetching && "fhint:opacity-60",
          )}
        >
          {SERIES.map((series) => (
            <KpiCard
              key={series.key}
              series={series}
              report={ready ? report : null}
              isLoading={activity.isLoading}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default CustomerActivity;
