import { __ } from "@wordpress/i18n";
import RequestError from "@/components/RequestError";
import { dialogButton } from "@/lib/panelStyles";

/** A read that failed, and the button that tries it again. */
export function LoadError({ error, title, onRetry }) {
  return (
    <div className="fhint:grid fhint:justify-items-start fhint:gap-3">
      <RequestError error={error} title={title} />
      <button type="button" onClick={onRetry} className={dialogButton}>
        {__("Try Again", "foundhint-local-seo")}
      </button>
    </div>
  );
}

export default LoadError;
