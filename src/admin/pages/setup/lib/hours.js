import { __ } from "@wordpress/i18n";

/**
 * Weekly opening hours.
 *
 * Each day is in one of four states, and the first two are genuinely
 * different things:
 *
 * - **not set** — never filled in. Publishes nothing.
 * - **closed** — deliberately shut that day. Published as closed.
 * - **24 hours**
 * - **open** — one or more periods; two periods is a lunch break.
 *
 * Treating "not set" as "closed" would publish "closed Sunday" for a
 * business that simply hasn't got to Sunday yet, so the two are kept
 * distinct all the way through to the payload: a day left unset is omitted
 * from the request entirely.
 */

export const DAY_MODES = {
  UNSET: "unset",
  OPEN: "open",
  CLOSED: "closed",
  TWENTY_FOUR: "24h",
};

/**
 * Turn the API's opening_hours payload into editor state.
 *
 * @param {object} payload The location's opening_hours object.
 * @return {Array} One entry per day, in the order the server returned.
 */
export function hoursToState(payload) {
  const days = payload?.days ?? [];

  return days.map((day) => {
    let mode = DAY_MODES.UNSET;

    if (day.configured) {
      const first = day.periods[0];

      if (first?.is_24h) {
        mode = DAY_MODES.TWENTY_FOUR;
      } else if (first?.is_closed) {
        mode = DAY_MODES.CLOSED;
      } else {
        mode = DAY_MODES.OPEN;
      }
    }

    return {
      dayOfWeek: day.day_of_week,
      dayName: day.day_name,
      mode,
      periods:
        mode === DAY_MODES.OPEN
          ? day.periods.map((period) => ({
              open_time: period.open_time,
              close_time: period.close_time,
            }))
          : [{ open_time: "09:00", close_time: "17:00" }],
    };
  });
}

/**
 * A blank week, for a location that has no hours yet.
 *
 * Day names come from Intl rather than a hardcoded English list, and day
 * numbering matches the API's (0 = Sunday), while the display order starts
 * on Monday — the two are separate concerns and conflating them would shift
 * every day by one.
 *
 * @return {Array} Editor state for an unconfigured week.
 */
export function emptyHoursState() {
  const formatter = new Intl.DateTimeFormat(undefined, { weekday: "long" });
  // 2024-01-07 was a Sunday, so adding the day number lands on that weekday.
  const nameFor = (dayOfWeek) =>
    formatter.format(new Date(Date.UTC(2024, 0, 7 + dayOfWeek)));

  return [1, 2, 3, 4, 5, 6, 0].map((dayOfWeek) => ({
    dayOfWeek,
    dayName: nameFor(dayOfWeek),
    mode: DAY_MODES.UNSET,
    periods: [{ open_time: "09:00", close_time: "17:00" }],
  }));
}

/**
 * Turn editor state into the write payload.
 *
 * Days left unset are omitted rather than sent, because omitting is what
 * the API reads as "not configured".
 *
 * @param {Array} state Editor state.
 * @return {object} An opening_hours payload.
 */
export function stateToPayload(state) {
  const payload = {};

  state.forEach((day) => {
    if (day.mode === DAY_MODES.UNSET) {
      return;
    }

    if (day.mode === DAY_MODES.CLOSED) {
      payload[day.dayOfWeek] = { is_closed: true };
      return;
    }

    if (day.mode === DAY_MODES.TWENTY_FOUR) {
      payload[day.dayOfWeek] = { is_24h: true };
      return;
    }

    payload[day.dayOfWeek] = {
      periods: day.periods.map((period) => ({
        open_time: period.open_time,
        close_time: period.close_time,
      })),
    };
  });

  return payload;
}

// Built per render rather than at module load so the labels follow the
// active locale rather than whichever one was loaded first.
export const modeItems = () => [
  { value: DAY_MODES.UNSET, label: __("Not set", "foundhint-local-seo") },
  { value: DAY_MODES.OPEN, label: __("Open", "foundhint-local-seo") },
  { value: DAY_MODES.CLOSED, label: __("Closed", "foundhint-local-seo") },
  {
    value: DAY_MODES.TWENTY_FOUR,
    label: __("Open 24 hours", "foundhint-local-seo"),
  },
];
