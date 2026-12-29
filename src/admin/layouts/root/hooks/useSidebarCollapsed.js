import { useCallback, useState } from "react";

// Kept in this browser only, like the selected location: a convenience, not
// data. Storage can be unavailable; then the sidebar just starts expanded.
const KEY = "fhint:sidebar-collapsed";

function readCollapsed() {
  try {
    return window.localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * Whether the sidebar is collapsed to its icons, remembered across visits.
 *
 * @return {[boolean, () => void]} The state, and a function that flips it.
 */
export function useSidebarCollapsed() {
  const [collapsed, setCollapsed] = useState(readCollapsed);

  const toggle = useCallback(() => {
    const next = !collapsed;

    setCollapsed(next);

    try {
      window.localStorage.setItem(KEY, next ? "1" : "0");
    } catch {
      // Not remembered; it still works for this visit.
    }
  }, [collapsed]);

  return [collapsed, toggle];
}
