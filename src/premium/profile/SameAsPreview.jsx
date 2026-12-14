import { useState } from "react";
import { __, _n, sprintf } from "@wordpress/i18n";
import { help, linkButton } from "@/pages/profile/styles";

/**
 * The links as the website's schema carries them (`sameAs`).
 *
 * @param {Object}   props
 * @param {string[]} props.sameAs The working links in the form.
 * @param {string[]} props.saved  The links saved before.
 */
export function SameAsPreview({ sameAs, saved }) {
  const [showJson, setShowJson] = useState(false);

  return (
    <div className="fhint:grid fhint:gap-2 fhint:border fhint:border-border fhint:bg-muted fhint:px-[15px] fhint:py-[13px]">
      <div className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-3">
        <span className="fhint:min-w-0 fhint:flex-1 fhint:text-sm">
          <strong>
            {sprintf(
              /* translators: %d: number of links. */
              _n(
                "%d link will be added to your business markup as sameAs.",
                "%d links will be added to your business markup as sameAs.",
                sameAs.length,
                "found-hint-premium",
              ),
              sameAs.length,
            )}
          </strong>{" "}
          <span className="fhint:text-muted-strong">
            {__("Empty and broken links are left out.", "found-hint-premium")}
          </span>
        </span>
        {sameAs.length ? (
          <button
            type="button"
            onClick={() => setShowJson((value) => !value)}
            aria-expanded={showJson}
            className={linkButton}
          >
            {showJson
              ? __("Hide the markup", "found-hint-premium")
              : __("Show the markup", "found-hint-premium")}
          </button>
        ) : null}
      </div>
      {showJson && sameAs.length ? (
        <pre className="fhint:m-0 fhint:overflow-auto fhint:border fhint:border-border fhint:bg-card fhint:p-3 fhint:font-mono fhint:text-[12px] fhint:leading-[1.5]">
          {JSON.stringify({ sameAs }, null, 2)}
        </pre>
      ) : null}
      {!sameAs.length && saved?.length ? (
        <span className={help}>
          {__(
            "The links saved before are still in your markup until you save.",
            "found-hint-premium",
          )}
        </span>
      ) : null}
    </div>
  );
}

export default SameAsPreview;
