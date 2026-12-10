import { useEffect, useState } from "react";

/**
 * The current time, refreshed every `interval` milliseconds, so text such
 * as "Updated 3 minutes ago" keeps counting while the page is open.
 *
 * @param {number} interval How often to tick.
 * @return {number} Milliseconds since the epoch.
 */
export function useNow(interval = 60000) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), interval);

    return () => clearInterval(timer);
  }, [interval]);

  return now;
}

export default useNow;
