import { __, sprintf } from "@wordpress/i18n";

/**
 * The score in a ring filled to match. The number is the meaning; the ring
 * and its colour only echo it. Drawn as the dashboard's completeness ring.
 *
 * @param {Object} props
 * @param {number} props.score 0 to 100.
 * @param {string} props.tone  CSS colour for the filled part.
 */
export function ScoreRing({ score, tone }) {
  return (
    <div
      role="img"
      aria-label={sprintf(
        /* translators: %d: the audit score. */
        __("Score: %d out of 100", "foundhint-local-seo"),
        score,
      )}
      className="fhint:grid fhint:size-28 fhint:flex-none fhint:place-items-center fhint:rounded-full"
      style={{
        background: `conic-gradient(${tone} ${score * 3.6}deg, var(--muted) 0)`,
      }}
    >
      <span className="fhint:grid fhint:size-23 fhint:place-content-center fhint:justify-items-center fhint:rounded-full fhint:bg-card">
        <span className="fhint:font-heading fhint:text-[32px] fhint:leading-none fhint:font-extrabold">
          {score}
        </span>
        <span className="fhint:mt-1 fhint:text-[12px] fhint:text-muted-strong">
          {__("of 100", "foundhint-local-seo")}
        </span>
      </span>
    </div>
  );
}

export default ScoreRing;
