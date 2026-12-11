import { useCallback } from "react";
import { __ } from "@wordpress/i18n";
import { LockIcon } from "lucide-react";
import { activateUrl, licenseInactive, upgradeUrl } from "@/lib/pro";
import { LOCKED_COPY } from "../../lib/lockedCopy";
import { TABS } from "../../lib/tabs";
import { muted, panel, panelTitle, primaryAction } from "../styles";

/**
 * A Schema Manager tab without FoundHint Premium: its screen blurred, out of
 * reach of the mouse, the keyboard and screen readers, under a card saying
 * what it does and how to get it — or, with Premium installed but its
 * licence not active, how to activate it.
 *
 * @param {Object} props
 * @param {string} props.tab      The open tab.
 * @param {*}      props.children The tab's screen.
 */
export function LockedTab({ tab, children }) {
  const inactive = licenseInactive() && activateUrl();
  const title = TABS.find(([key]) => key === tab)[1]();

  // Set by hand: React 18 drops `inert` and React 19 wants a boolean.
  const inert = useCallback((node) => {
    node?.setAttribute("inert", "");
  }, []);

  return (
    <div className="fhint:relative fhint:max-h-160 fhint:min-h-90 fhint:overflow-hidden fhint:border fhint:border-border">
      <div
        ref={inert}
        aria-hidden="true"
        className="fhint:pointer-events-none fhint:blur-sm fhint:select-none"
      >
        {children}
      </div>

      <div className="fhint:absolute fhint:inset-0 fhint:grid fhint:place-items-center fhint:bg-card/40 fhint:p-4">
        <div
          className={`${panel} fhint:grid fhint:max-w-96 fhint:justify-items-center fhint:gap-2.5 fhint:px-6 fhint:py-5 fhint:text-center fhint:shadow-lg`}
        >
          <h3
            className={`${panelTitle} fhint:flex fhint:items-center fhint:gap-2`}
          >
            <LockIcon
              aria-hidden="true"
              className="fhint:size-4 fhint:text-primary"
            />
            {title}
          </h3>
          <p className={`${muted} fhint:m-0 fhint:leading-relaxed`}>
            {LOCKED_COPY[tab]()}{" "}
            {inactive
              ? __(
                  "FoundHint Premium is installed; activate its licence to use it. Everything you saved comes back as it was.",
                  "foundhint-local-seo",
                )
              : __("It's part of FoundHint Premium.", "foundhint-local-seo")}
          </p>
          <a
            href={inactive ? activateUrl() : upgradeUrl()}
            target={inactive ? undefined : "_blank"}
            rel={inactive ? undefined : "noopener noreferrer"}
            className={`${primaryAction} fhint:text-primary-foreground! fhint:no-underline`}
          >
            {inactive
              ? __("Activate licence", "foundhint-local-seo")
              : __("Get Premium", "foundhint-local-seo")}
            {inactive ? null : (
              <span className="fhint:sr-only">
                {__("(opens in a new tab)", "foundhint-local-seo")}
              </span>
            )}
          </a>
        </div>
      </div>
    </div>
  );
}

export default LockedTab;
