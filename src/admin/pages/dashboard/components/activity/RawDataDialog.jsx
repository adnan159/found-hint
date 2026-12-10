import { __, sprintf } from "@wordpress/i18n";
import { toast } from "sonner";
import { dialogButton, primaryAction } from "@/lib/panelStyles";
import ReviewsDialog from "@/pages/reviews/components/ReviewsDialog";
import { csvText, downloadCsv } from "@/pages/reviews/lib/csv";
import { dayLabel, rawRows } from "../../lib/activity";

/**
 * Every point of the trend as a table — newest first — with **Export CSV**.
 * The table is also how the chart's numbers reach anyone who cannot read
 * the lines. Cells are written formula-safe, as the reviews export.
 *
 * @param {Object}   props
 * @param {Object}   props.report  The activity report.
 * @param {Function} props.onClose Close the dialog.
 */
export function RawDataDialog({ report, onClose }) {
  const { header, rows } = rawRows(report);
  const weekly = report.step === "week";

  const exportCsv = () => {
    downloadCsv(
      `foundhint-activity-${report.window.from}-to-${report.window.to}.csv`,
      csvText(header, rows),
    );
    toast.success(
      sprintf(
        /* translators: %d: number of rows written. */
        __("Exported %d rows to a CSV file.", "foundhint-local-seo"),
        rows.length,
      ),
    );
  };

  return (
    <ReviewsDialog
      title={__("Activity data", "foundhint-local-seo")}
      description={sprintf(
        weekly
          ? /* translators: 1: first day, 2: last day. */
            __("One row per week, %1$s to %2$s.", "foundhint-local-seo")
          : /* translators: 1: first day, 2: last day. */
            __("One row per day, %1$s to %2$s.", "foundhint-local-seo"),
        dayLabel(report.window.from, true),
        dayLabel(report.window.to, true),
      )}
      onClose={onClose}
      width="fhint:sm:max-w-180"
      footer={
        <>
          <button type="button" onClick={onClose} className={dialogButton}>
            {__("Close", "foundhint-local-seo")}
          </button>
          <button type="button" onClick={exportCsv} className={primaryAction}>
            {__("Export CSV", "foundhint-local-seo")}
          </button>
        </>
      }
    >
      <div className="fhint:max-h-[52vh] fhint:overflow-auto fhint:border fhint:border-border">
        <table className="fhint:w-full fhint:min-w-120 fhint:border-collapse fhint:text-[13px]">
          <thead className="fhint:sticky fhint:top-0 fhint:bg-muted">
            <tr>
              {header.map((title) => (
                <th
                  key={title}
                  scope="col"
                  className="fhint:border-b fhint:border-b-border fhint:px-3 fhint:py-2.25 fhint:text-left fhint:text-[12px] fhint:font-bold"
                >
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[...rows].reverse().map((row) => (
              <tr key={row[0]} className="fhint:border-b fhint:border-b-border">
                {row.map((value, column) => (
                  <td key={column} className="fhint:px-3 fhint:py-1.75">
                    {column < (weekly ? 2 : 1)
                      ? dayLabel(value, true)
                      : Number(value).toLocaleString()}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ReviewsDialog>
  );
}

export default RawDataDialog;
