import ActionButton from "@/components/ActionButton";
import { useState } from "react";
import { __ } from "@wordpress/i18n";
import { TableIcon, TrendingUpIcon } from "lucide-react";
import { cn } from "cn";
import Panel from "@/components/Panel";
import { Skeleton } from "@/components/ui/skeleton";
import useActivity from "../../hooks/useActivity";
import { SERIES } from "../../lib/activity";
import ActivityNotice from "./ActivityNotice";
import RangePicker from "./RangePicker";
import RawDataDialog from "./RawDataDialog";
import SeriesToggles from "./SeriesToggles";
import TrendChart from "./TrendChart";

/**
 * Activity trend: the four figures over time — one point a day up to 92
 * days, one a week beyond. The ranges and the button that opens the raw
 * data are in the heading row; the line switches sit above the chart.
 * Drawn by `Panel`, as Customer Activity above it.
 */
export function ActivityTrend() {
  const activity = useActivity("30D");
  const { report } = activity;
  const ready = report?.state === "ready";
  const loading = activity.isLoading || (!report && !activity.isError);
  const [hidden, setHidden] = useState({});
  const [raw, setRaw] = useState(false);
  const visible = SERIES.filter((series) => !hidden[series.key]);

  return (
    <Panel
      icon={TrendingUpIcon}
      title={__("Activity trend", "foundhint-local-seo")}
      actions={
        ready && !activity.isError ? (
          <>
            <RangePicker
              label={__("Activity trend date range", "foundhint-local-seo")}
              value={activity.range}
              onChange={activity.setRange}
            />
            <ActionButton
              variant="outline"
              type="button"
              aria-haspopup="dialog"
              onClick={() => setRaw(true)}
            >
              <TableIcon className="fhint:size-3.5" aria-hidden="true" />
              {__("View Raw Data", "foundhint-local-seo")}
            </ActionButton>
          </>
        ) : null
      }
    >
      {loading ? (
        <Skeleton className="fhint:h-72 fhint:w-full" />
      ) : activity.isError || !ready ? (
        <ActivityNotice
          report={activity.isError ? { state: "error" } : report}
          onRetry={activity.refetch}
        />
      ) : (
        <>
          <SeriesToggles
            hidden={hidden}
            onToggle={(key) =>
              setHidden((now) => ({ ...now, [key]: !now[key] }))
            }
          />

          <div className={cn(activity.isFetching && "fhint:opacity-60")}>
            {visible.length ? (
              <TrendChart
                points={report.points}
                visible={visible}
                step={report.step}
              />
            ) : (
              <p className="fhint:m-0 fhint:grid fhint:h-50 fhint:place-items-center fhint:border fhint:border-dashed fhint:border-input fhint:text-sm fhint:text-muted-strong">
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
      )}
    </Panel>
  );
}

export default ActivityTrend;
