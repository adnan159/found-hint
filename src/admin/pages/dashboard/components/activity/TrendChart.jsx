import { useState } from "react";
import { __, sprintf } from "@wordpress/i18n";
import { dayLabel } from "../../lib/activity";
import { areaPoints, labelIndexes, linePoints, niceMax } from "../../lib/chart";
import ChartTooltip from "./ChartTooltip";

const W = 1000;
const H = 240;

/**
 * The activity lines. Hover, or focus the chart and use the arrow keys, to
 * read one day (or week): the box beside the line lists every figure, and
 * screen readers hear it. The Raw data table carries every number too.
 *
 * @param {Object}   props
 * @param {Object[]} props.points  Report points `{ from, to, views, … }`.
 * @param {Object[]} props.visible SERIES entries switched on.
 * @param {string}   props.step    'day' or 'week'.
 */
export function TrendChart({ points, visible, step }) {
  const [index, setIndex] = useState(null);
  const top = niceMax(
    Math.max(0, ...points.flatMap((p) => visible.map((s) => p[s.key] ?? 0))),
  );
  const last = Math.max(1, points.length - 1);
  const point = index === null ? null : points[index];
  const at = index === null ? 0 : (index / last) * 100;

  const describe = (p) =>
    step === "week"
      ? sprintf(
          /* translators: %s: first day of the week. */
          __("Week of %s", "foundhint-local-seo"),
          dayLabel(p.from),
        )
      : dayLabel(p.from, true);

  const onKeyDown = (event) => {
    const moves = { ArrowLeft: -1, ArrowRight: 1 };

    if (event.key in moves) {
      event.preventDefault();
      setIndex((i) =>
        Math.min(
          points.length - 1,
          Math.max(0, (i ?? last) + moves[event.key]),
        ),
      );
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      setIndex(event.key === "Home" ? 0 : points.length - 1);
    }
  };

  return (
    <div>
      <div className="fhint:relative fhint:ml-9.5 fhint:h-60">
        {[0, 1 / 3, 2 / 3, 1].map((f) => (
          <span
            key={f}
            aria-hidden="true"
            className="fhint:absolute fhint:inset-x-0 fhint:h-px fhint:bg-muted"
            style={{ top: `${(1 - f) * 100}%` }}
          >
            <span className="fhint:absolute fhint:-left-9.5 fhint:w-8 fhint:-translate-y-1/2 fhint:text-right fhint:text-[11px] fhint:text-muted-strong">
              {Math.round(top * f)}
            </span>
          </span>
        ))}

        <div
          tabIndex={0}
          role="group"
          aria-label={__(
            "Activity trend chart. Use the left and right arrow keys to read each point.",
            "foundhint-local-seo",
          )}
          onKeyDown={onKeyDown}
          onFocus={() => setIndex((i) => i ?? points.length - 1)}
          onBlur={() => setIndex(null)}
          onMouseLeave={() => setIndex(null)}
          onMouseMove={(event) => {
            const box = event.currentTarget.getBoundingClientRect();
            setIndex(
              Math.min(
                points.length - 1,
                Math.max(
                  0,
                  Math.round(((event.clientX - box.left) / box.width) * last),
                ),
              ),
            );
          }}
          className="fhint:absolute fhint:inset-0 fhint:outline-none fhint:focus-visible:ring-2 fhint:focus-visible:ring-ring"
        >
          <svg
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="none"
            aria-hidden="true"
            className="fhint:block fhint:size-full"
          >
            {/* Profile views is filled faintly underneath, as in the design. */}
            {visible.some((s) => s.key === "views") ? (
              <polygon
                points={areaPoints(points, "views", top, W, H)}
                fill={visible.find((s) => s.key === "views").color}
                fillOpacity="0.08"
              />
            ) : null}
            {visible.map((s) => (
              <polyline
                key={s.key}
                points={linePoints(points, s.key, top, W, H)}
                fill="none"
                stroke={s.color}
                strokeWidth="2"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>

          {point ? (
            <ChartTooltip
              at={at}
              title={describe(point)}
              point={point}
              visible={visible}
            />
          ) : null}
        </div>
      </div>

      <div
        aria-hidden="true"
        className="fhint:mt-2 fhint:ml-9.5 fhint:flex fhint:justify-between fhint:text-[11.5px] fhint:text-muted-strong"
      >
        {labelIndexes(points.length).map((i) => (
          <span key={i}>{dayLabel(points[i].from)}</span>
        ))}
      </div>
    </div>
  );
}

export default TrendChart;
