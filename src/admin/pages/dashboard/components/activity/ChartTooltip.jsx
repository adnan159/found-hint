/**
 * The hover line and the box beside it, listing every figure for one point.
 * `role="status"` so screen readers hear it as the arrow keys move.
 *
 * @param {Object}   props
 * @param {number}   props.at      Position across the chart, 0 to 100.
 * @param {string}   props.title   The day or week.
 * @param {Object}   props.point   The point's figures.
 * @param {Object[]} props.visible SERIES entries shown.
 */
export function ChartTooltip({ at, title, point, visible }) {
  return (
    <>
      <span
        aria-hidden="true"
        className="fhint:pointer-events-none fhint:absolute fhint:inset-y-0 fhint:w-px fhint:bg-muted-foreground"
        style={{ left: `${at}%` }}
      />
      <div
        role="status"
        className="fhint:pointer-events-none fhint:absolute fhint:top-1.5 fhint:grid fhint:min-w-37.5 fhint:gap-0.75 fhint:border fhint:border-input fhint:bg-card fhint:px-2.75 fhint:py-2.25 fhint:shadow-md"
        style={
          at > 70
            ? { right: `calc(${100 - at}% + 8px)` }
            : { left: `calc(${at}% + 8px)` }
        }
      >
        <strong className="fhint:text-[12px]">{title}</strong>
        {visible.map((series) => (
          <span
            key={series.key}
            className="fhint:flex fhint:items-center fhint:gap-1.5 fhint:text-[12px]"
          >
            <span
              aria-hidden="true"
              className="fhint:size-2 fhint:rounded-full"
              style={{ background: series.color }}
            />
            <span className="fhint:flex-1">{series.short()}</span>
            <strong>{(point[series.key] ?? 0).toLocaleString()}</strong>
          </span>
        ))}
      </div>
    </>
  );
}

export default ChartTooltip;
