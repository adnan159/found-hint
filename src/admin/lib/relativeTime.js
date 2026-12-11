/**
 * "12 minutes ago", in the site's language.
 *
 * @param {string} value UTC MySQL datetime.
 * @param {number} now   Current time in milliseconds.
 * @return {string} Relative time, or "" when unreadable.
 */
export function relativeTime(value, now = Date.now()) {
  if (!value) {
    return "";
  }

  const then = new Date(`${value.replace(" ", "T")}Z`).getTime();

  if (Number.isNaN(then)) {
    return "";
  }

  const seconds = Math.round((then - now) / 1000);
  const formatter = new Intl.RelativeTimeFormat(
    document.documentElement.lang || undefined,
    { numeric: "auto" },
  );

  const units = [
    ["year", 31536000],
    ["month", 2592000],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];

  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) {
      return formatter.format(Math.round(seconds / size), unit);
    }
  }

  return formatter.format(0, "second");
}

export default relativeTime;
