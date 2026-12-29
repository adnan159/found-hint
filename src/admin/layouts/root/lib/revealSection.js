/**
 * Scroll a section into view and put focus on its heading.
 *
 * Returns false when the section is not on the page yet, which is how the
 * caller knows to keep waiting.
 *
 * @param {string} id Section element id.
 * @return {boolean} Whether the section was found.
 */
export function revealSection(id) {
  const el = document.getElementById(id);

  if (!el) {
    return false;
  }

  // A collapsed disclosure would otherwise be jumped to and show nothing
  // but its own title — the sidebar promised that section, so open it.
  if (el.tagName === "DETAILS") {
    el.open = true;
  }

  el.scrollIntoView({ behavior: "smooth", block: "start" });

  const heading = el.querySelector("[data-slot='card-title']") ?? el;

  heading.setAttribute("tabindex", "-1");
  heading.focus({ preventScroll: true });

  return true;
}
