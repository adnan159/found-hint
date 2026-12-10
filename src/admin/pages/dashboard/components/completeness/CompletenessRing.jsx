import { __, sprintf } from "@wordpress/i18n";

/**
 * A ring filled to `percent`, with the number in the middle. The number is
 * the meaning; the ring and its tone only echo it.
 *
 * @param {Object} props
 * @param {number} props.percent 0 to 100.
 * @param {string} props.tone    CSS colour for the filled part.
 */
export function CompletenessRing({ percent, tone }) {
  return (
    <div
      role="img"
      aria-label={sprintf(
        /* translators: %d: percentage of the profile that is filled in. */
        __("%d%% complete", "foundhint-local-seo"),
        percent,
      )}
      className="fhint:grid fhint:size-20 fhint:flex-none fhint:place-items-center fhint:rounded-full"
      style={{
        background: `conic-gradient(${tone} ${percent * 3.6}deg, var(--muted) 0)`,
      }}
    >
      <span className="fhint:grid fhint:size-16.5 fhint:place-items-center fhint:rounded-full fhint:bg-card fhint:text-[19px] fhint:font-bold">
        {sprintf(
          /* translators: %d: a percentage. */
          __("%d%%", "foundhint-local-seo"),
          percent,
        )}
      </span>
    </div>
  );
}

export default CompletenessRing;
