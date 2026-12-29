import { __, sprintf } from "@wordpress/i18n";
import { help } from "@/pages/profile/styles";
import { categoryLabel, percentTone, points } from "../lib/audit";

/**
 * The score taken apart. The points add up to it on purpose: a number you
 * cannot take apart is a number you cannot act on.
 *
 * @param {Object} props
 * @param {Object} props.scores `category_scores` from the stored run.
 */
export function CategoryScores({ scores }) {
  return (
    <ul className="fhint:m-0 fhint:grid fhint:min-w-0 fhint:list-none fhint:gap-4 fhint:p-0">
      {Object.entries(scores).map(([id, category]) => (
        <li key={id} className="fhint:m-0 fhint:grid fhint:gap-1.5">
          <span className="fhint:flex fhint:flex-wrap fhint:items-baseline fhint:gap-x-2 fhint:text-sm">
            <strong>{categoryLabel(id)}</strong>
            <span className={help}>
              {sprintf(
                /* translators: 1: checks passed, 2: checks run. */
                __("%1$d of %2$d checks passed", "foundhint-local-seo"),
                category.passed,
                category.checks,
              )}
            </span>
            <span className="fhint:ml-auto fhint:tabular-nums">
              {sprintf(
                /* translators: 1: points earned, 2: points available. */
                __("%1$s of %2$s points", "foundhint-local-seo"),
                points(category.earned),
                points(category.effective_weight),
              )}
            </span>
          </span>
          <span
            aria-hidden="true"
            className="fhint:block fhint:h-2 fhint:bg-muted"
          >
            <span
              className="fhint:block fhint:h-full"
              style={{
                width: `${category.percent}%`,
                background: percentTone(category.percent),
              }}
            />
          </span>
        </li>
      ))}
    </ul>
  );
}

export default CategoryScores;
