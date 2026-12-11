/**
 * A round top for the y axis just above the largest value, so the gridlines
 * fall on readable numbers: 1.5, 3, 6 or 12 times a power of ten.
 *
 * @param {number} max Largest value shown.
 * @return {number} Axis top.
 */
export function niceMax(max) {
  if (!(max > 0)) {
    return 10;
  }

  const power = 10 ** Math.floor(Math.log10(max));
  const ratio = max / power;
  const step = ratio <= 1.5 ? 1.5 : ratio <= 3 ? 3 : ratio <= 6 ? 6 : 12;

  return Math.max(3, Math.round(step * power));
}

/**
 * The SVG `points` for one series across a chart `width` × `height`.
 *
 * @param {Object[]} points Chart points.
 * @param {string}   key    Series key.
 * @param {number}   top    Axis top.
 * @param {number}   width  Chart width.
 * @param {number}   height Chart height.
 * @return {string} SVG points attribute.
 */
export function linePoints(points, key, top, width, height) {
  const last = Math.max(1, points.length - 1);

  return points
    .map((point, index) => {
      const x = (index / last) * width;
      const y = height - ((point[key] ?? 0) / top) * height;

      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

/**
 * The SVG `points` for the area under one series: its line, closed along
 * the bottom of the chart.
 *
 * @param {Object[]} points Chart points.
 * @param {string}   key    Series key.
 * @param {number}   top    Axis top.
 * @param {number}   width  Chart width.
 * @param {number}   height Chart height.
 * @return {string} SVG points attribute.
 */
export function areaPoints(points, key, top, width, height) {
  const last = points.length > 1 ? width : 0;

  return `0,${height} ${linePoints(points, key, top, width, height)} ${last},${height}`;
}

/**
 * Indexes for up to five evenly spaced x-axis labels.
 *
 * @param {number} count Number of points.
 * @return {number[]} Point indexes.
 */
export function labelIndexes(count) {
  if (count <= 1) {
    return count ? [0] : [];
  }

  return [
    ...new Set([0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(f * (count - 1)))),
  ];
}
