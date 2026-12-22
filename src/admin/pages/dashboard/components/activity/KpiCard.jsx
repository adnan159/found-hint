import { cn } from "cn";
import { changeSummary, compactNumber } from "../../lib/activity";

const TONES = {
  up: "fhint:text-success",
  down: "fhint:text-destructive",
};

/**
 * One figure, in the same box as the Reviews card's figures: label, total,
 * then the change and what it is compared with. The arrow carries the
 * direction; its colour only echoes it.
 *
 * Renders a `dt` / `dd` pair, so it belongs inside a `dl`.
 *
 * @param {Object} props
 * @param {Object} props.series From SERIES.
 * @param {Object} props.report The activity report.
 */
export function KpiCard({ series, report }) {
  const { chip, note, tone } = changeSummary(
    report.change?.[series.key],
    report,
    series.key,
  );

  return (
    <div className="fhint:min-w-0 fhint:border fhint:border-border fhint:p-4">
      <dt className="fhint:text-[13px] fhint:leading-4 fhint:font-medium fhint:text-muted-strong fhint:capitalize">
        {series.label()}
      </dt>
      <dd className="fhint:m-0 fhint:mt-1.5 fhint:text-[30px] fhint:leading-8 fhint:font-bold fhint:tracking-[-0.02em] fhint:tabular-nums">
        {compactNumber(report.totals?.[series.key])}
      </dd>
      <dd className="fhint:m-0 fhint:mt-1 fhint:text-[12.5px] fhint:leading-4.5 fhint:text-muted-strong">
        {chip ? (
          <>
            <span className={cn("fhint:font-bold", TONES[tone])}>
              {chip}
            </span>{" "}
          </>
        ) : null}
        {note}
      </dd>
    </div>
  );
}

export default KpiCard;
