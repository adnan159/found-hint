import { __ } from "@wordpress/i18n";
import ScreenTitleBar from "@/components/ScreenTitleBar";
import { pillButton } from "@/components/location-bar/styles";
import useSelectedLocation from "@/hooks/useSelectedLocation";

/**
 * The page both setups draw in: the title bar every screen has, the way out
 * of setup, and a reading-width column.
 *
 * @param {Object}   props
 * @param {string}   props.note     Where in setup this is: "Step 2 of 6".
 * @param {Function} props.onLeave
 * @param {boolean}  [props.busy]   Nothing can be left halfway.
 */
export function SetupFrame({ note, onLeave, busy = false, children }) {
  const { ready } = useSelectedLocation();

  return (
    <>
      <ScreenTitleBar
        title={__("Setup", "foundhint-local-seo")}
        ready={ready}
        note={
          <span className="fhint:text-sm fhint:text-muted-strong">{note}</span>
        }
        actions={
          <button
            type="button"
            onClick={onLeave}
            disabled={busy}
            className={pillButton}
          >
            {__("I'll Do This Later", "foundhint-local-seo")}
          </button>
        }
      />
      <div className="fhint:mx-auto fhint:grid fhint:w-full fhint:max-w-240 fhint:gap-5">
        {children}
      </div>
    </>
  );
}

export default SetupFrame;
