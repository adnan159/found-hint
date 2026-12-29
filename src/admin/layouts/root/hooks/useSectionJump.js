import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { revealSection } from "../lib/revealSection";

/**
 * Jump to a section of a screen, opening the screen first if needed.
 *
 * @param {string}  to       The screen's route.
 * @param {boolean} isActive Whether that screen is the current one.
 * @return {(id: string) => void} Goes to the section with that element id.
 */
export function useSectionJump(to, isActive) {
  const navigate = useNavigate();
  const [pending, setPending] = useState(null);

  // Jumping to a section is a navigation, so it moves focus there as well
  // as scrolling — otherwise a keyboard user is left where they started
  // and only sighted users actually arrive.
  //
  // A jump from another screen cannot act immediately: the destination has
  // to mount and load its data before the section exists, and how long that
  // takes is the network's business, not something to guess at with a
  // timeout. So the request is parked and an effect watches for the element
  // to appear. Waiting also settles a second race — the destination's
  // ScreenTitleBar moves focus to the page title on mount, and the section has
  // to win that, because the section is what was asked for.
  const goToSection = (id) => {
    if (isActive) {
      revealSection(id);
      return;
    }

    setPending(id);
    navigate(to);
  };

  useEffect(() => {
    if (!pending || !isActive) {
      return undefined;
    }

    let attempt = 0;

    // Always reveal from a task rather than straight from this effect. The
    // sidebar sits above the screen in the tree, so its effects run first,
    // and revealing inline would be immediately undone by the destination's
    // own ScreenTitleBar, which moves focus to the page title when it mounts.
    // A task runs after every effect in that commit, so the section wins —
    // and it should, because the section is what was asked for.
    const settle = () => {
      window.clearTimeout(attempt);
      attempt = window.setTimeout(() => {
        if (revealSection(pending)) {
          setPending(null);
        }
      }, 0);
    };

    settle();

    // Watch for the section being added rather than re-checking on a timer.
    // An observer fires on the DOM change itself, so it is neither slower
    // than it needs to be nor dependent on frames being painted —
    // `requestAnimationFrame` is throttled to a stop in a background tab,
    // which would leave a jump hanging until the tab was looked at again.
    const observer = new MutationObserver(settle);

    observer.observe(document.body, { childList: true, subtree: true });

    // If the screen has not produced the section in two seconds it is not
    // going to — a failed load, most likely — and quietly giving up beats
    // scrolling somewhere arbitrary later on.
    const deadline = window.setTimeout(() => setPending(null), 2000);

    return () => {
      observer.disconnect();
      window.clearTimeout(attempt);
      window.clearTimeout(deadline);
    };
  }, [pending, isActive]);

  return goToSection;
}
