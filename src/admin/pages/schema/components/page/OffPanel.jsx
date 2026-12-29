import { useEffect, useRef } from "react";
import { __, sprintf } from "@wordpress/i18n";
import { Building2Icon, CircleOffIcon } from "lucide-react";
import { HEAD_OFFICE, OFF_COPY } from "../../lib/offCopy";
import { linkAction, primaryAction } from "../styles";
import StatusBar from "./StatusBar";

/**
 * What a switched-off tab shows instead of its form, in the same card as
 * `OnBar`: that it is off, what turning it on does, and the button to do
 * it. The saved details are kept and come back as they were.
 *
 * @param {Object}   props
 * @param {string}   props.tab      The tab.
 * @param {boolean}  props.locked   No Premium: the button is not offered.
 * @param {boolean}  props.busy     The switch is being saved.
 * @param {Function} props.onTurnOn Switch the tab on.
 * @param {boolean}  props.headOffice 02: customers don't visit the main
 *                                    business (location setup).
 * @param {Function} props.onOpenTab  Open another tab by key.
 */
export function OffPanel({
  tab,
  locked,
  busy,
  onTurnOn,
  headOffice = false,
  onOpenTab,
}) {
  const office = tab === "localbusiness" && headOffice;
  const copy = office ? HEAD_OFFICE : OFF_COPY[tab];
  const heading = useRef(null);

  // Announced, and the place keyboard focus lands, when a tab goes off.
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [tab]);

  if (!copy) {
    return null;
  }

  return (
    <StatusBar
      aria-labelledby={`fhint-off-${tab}`}
      icon={office ? Building2Icon : CircleOffIcon}
      iconClassName="fhint:text-muted-foreground"
      title={
        <h2
          id={`fhint-off-${tab}`}
          ref={heading}
          tabIndex={-1}
          className="fhint:m-0 fhint:p-0 fhint:text-sm fhint:font-bold fhint:text-foreground fhint:outline-none"
        >
          {copy.title()}
        </h2>
      }
      links={
        office && onOpenTab ? (
          <>
            <button
              type="button"
              onClick={() => onOpenTab("organization")}
              className={linkAction}
            >
              {__("Open 01 Organization", "foundhint-local-seo")}
            </button>
            <button
              type="button"
              onClick={() => onOpenTab("locations")}
              className={linkAction}
            >
              {__("Change in Location Setup", "foundhint-local-seo")}
            </button>
          </>
        ) : null
      }
      action={
        locked ? null : (
          <button
            type="button"
            onClick={onTurnOn}
            disabled={busy}
            className={primaryAction}
          >
            {busy
              ? sprintf(
                  /* translators: %s: e.g. "Turn on service schema". */
                  __("%s…", "foundhint-local-seo"),
                  copy.action(),
                )
              : copy.action()}
          </button>
        )
      }
    >
      {copy.body()}
    </StatusBar>
  );
}

export default OffPanel;
