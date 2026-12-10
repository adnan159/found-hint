import {
  EyeIcon,
  MousePointerClickIcon,
  NavigationIcon,
  PhoneIcon,
} from "lucide-react";
import { cn } from "cn";
import { Skeleton } from "@/components/ui/skeleton";
import { changeChip, compactNumber } from "../../lib/activity";

const ICONS = {
  views: EyeIcon,
  calls: PhoneIcon,
  directions: NavigationIcon,
  clicks: MousePointerClickIcon,
};

const TONES = {
  up: "fhint:bg-success-tint fhint:text-success",
  down: "fhint:bg-destructive-tint fhint:text-destructive",
  neutral: "fhint:bg-muted fhint:text-muted-strong",
};

/**
 * One figure: icon, total, label and the change against the period before.
 * The chip's arrow and words carry the direction; its colour only echoes it.
 *
 * @param {Object}   props
 * @param {Object}   props.series    From SERIES.
 * @param {?Object}  props.report    The activity report, null while loading.
 * @param {boolean}  props.isLoading Loading.
 */
export function KpiCard({ series, report, isLoading }) {
  const Icon = ICONS[series.key];
  const chip = report
    ? changeChip(report.change?.[series.key], report, series.key)
    : null;

  return (
    <div className="fhint:border fhint:border-border fhint:bg-card fhint:px-4.5 fhint:py-4">
      <span
        aria-hidden="true"
        className="fhint:grid fhint:size-7.5 fhint:place-items-center"
        style={{ color: series.ink, background: series.tint }}
      >
        <Icon className="fhint:size-3.75" />
      </span>

      {isLoading || !report ? (
        <Skeleton className="fhint:mt-3 fhint:h-11.5 fhint:w-full" />
      ) : (
        <div>
          <div className="fhint:mt-2.5 fhint:text-[28px] fhint:font-bold fhint:tracking-[-0.02em]">
            {compactNumber(report.totals?.[series.key])}
          </div>
          <div className="fhint:mb-2.5 fhint:text-[13px] fhint:text-muted-strong">
            {series.label()}
          </div>
          <span
            className={cn(
              "fhint:inline-block fhint:rounded-full fhint:px-2.25 fhint:py-0.75 fhint:text-[12px] fhint:font-bold",
              TONES[chip.tone],
            )}
          >
            {chip.text}
          </span>
        </div>
      )}
    </div>
  );
}

export default KpiCard;
