import { __ } from "@wordpress/i18n";
import { ActivityIcon } from "lucide-react";
import { cn } from "cn";
import Panel from "@/components/Panel";
import { Skeleton } from "@/components/ui/skeleton";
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
 * Every window ends on the newest day Google has reported. Drawn by `Panel`,
 * the section look of Reviews and Posts.
 */
export function CustomerActivity() {
  const activity = useActivity("30D");
  const { report, isError } = activity;
  const ready = report?.state === "ready";
  const loading = activity.isLoading || (!report && !isError);

  return (
    <Panel
      icon={ActivityIcon}
      title={__("Customer activity", "foundhint-local-seo")}
      actions={
        ready ? (
          <RangePicker
            label={__("Customer activity date range", "foundhint-local-seo")}
            value={activity.range}
            onChange={activity.setRange}
            custom
          />
        ) : null
      }
    >
      {ready && activity.range === "custom" ? (
        <CustomDates dates={activity.dates} />
      ) : null}

      {loading ? (
        <Skeleton className="fhint:h-27.5 fhint:w-full" />
      ) : isError || !ready ? (
        <ActivityNotice
          report={isError ? { state: "error" } : report}
          onRetry={activity.refetch}
        />
      ) : (
        <div className="fhint:@container">
          <dl
            aria-busy={activity.isFetching || undefined}
            className={cn(
              "fhint:m-0 fhint:grid fhint:gap-5 fhint:@md:grid-cols-2 fhint:@4xl:grid-cols-4",
              activity.isFetching && "fhint:opacity-60",
            )}
          >
            {SERIES.map((series) => (
              <KpiCard key={series.key} series={series} report={report} />
            ))}
          </dl>
        </div>
      )}
    </Panel>
  );
}

export default CustomerActivity;
