import { useState } from "react";
import { __ } from "@wordpress/i18n";
import { TableIcon } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import DashboardCard from "../DashboardCard";
import useActivity from "../../hooks/useActivity";
import { SERIES } from "../../lib/activity";
import ActivityNotice from "./ActivityNotice";
import RangePicker from "./RangePicker";
import RawDataDialog from "./RawDataDialog";
import SeriesToggles from "./SeriesToggles";
import TrendChart from "./TrendChart";

/**
 * Activity trend: the four figures over time — one point a day up to 92
 * days, one a week beyond — laid out as the design: the line switches at
 * the right of the title, the ranges with Raw data below, then the chart.
 */
export function ActivityTrend() {
  const activity = useActivity("30D");
  const { report } = activity;
  const ready = report?.state === "ready";
  const [hidden, setHidden] = useState({});
  const [raw, setRaw] = useState(false);
  const visible = SERIES.filter((series) => !hidden[series.key]);

  return (
    <DashboardCard
      title={__("Activity trend", "foundhint-local-seo")}
      actions={
        ready && !activity.isError ? (
          <SeriesToggles
            hidden={hidden}
            onToggle={(key) =>
              setHidden((now) => ({ ...now, [key]: !now[key] }))
            }
          />
        ) : null
      }
      isLoading={activity.isLoading}
      skeletonClassName="fhint:h-72"
    >
      {activity.isError || (report && !ready) ? (
        <ActivityNotice
          report={activity.isError ? { state: "error" } : report}
          onRetry={activity.refetch}
        />
      ) : ready ? (
        <>
          <div className="fhint:flex fhint:flex-wrap fhint:items-center fhint:justify-between fhint:gap-1.5">
            <RangePicker
              label={__("Activity trend date range", "foundhint-local-seo")}
              value={activity.range}
              onChange={activity.setRange}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setRaw(true)}
              className="fhint:rounded-full fhint:text-foreground!"
            >
              <TableIcon data-icon="inline-start" aria-hidden="true" />
              {__("Raw data", "foundhint-local-seo")}
            </Button>
          </div>

          <div className={cn(activity.isFetching && "fhint:opacity-60")}>
            {visible.length ? (
              <TrendChart
                points={report.points}
                visible={visible}
                step={report.step}
              />
            ) : (
              <p className="fhint:m-0 fhint:grid fhint:h-50 fhint:place-items-center fhint:border fhint:border-dashed fhint:border-input fhint:text-[13px] fhint:text-muted-strong">
                {__(
                  "Turn on at least one line above to see the chart.",
                  "foundhint-local-seo",
                )}
              </p>
            )}
          </div>

          {raw ? (
            <RawDataDialog report={report} onClose={() => setRaw(false)} />
          ) : null}
        </>
      ) : null}
    </DashboardCard>
  );
}

export default ActivityTrend;
