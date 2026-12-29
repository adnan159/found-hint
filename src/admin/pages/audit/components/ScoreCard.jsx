import { __, _n, sprintf } from "@wordpress/i18n";
import { GaugeIcon } from "lucide-react";
import Panel from "@/components/Panel";
import { relativeTime } from "@/lib/relativeTime";
import { help } from "@/pages/profile/styles";
import { bandOf, changeSince } from "../lib/audit";
import CategoryScores from "./CategoryScores";
import ScoreRing from "./ScoreRing";

/** "Up 6 points since the last audit." Nothing after a first run. */
function changeText(change) {
  if (change === null) {
    return "";
  }

  if (change === 0) {
    return __("Same as the last audit.", "foundhint-local-seo");
  }

  const size = Math.abs(change);

  return change > 0
    ? sprintf(
        /* translators: %d: points. */
        _n(
          "Up %d point since the last audit.",
          "Up %d points since the last audit.",
          size,
          "foundhint-local-seo",
        ),
        size,
      )
    : sprintf(
        /* translators: %d: points. */
        _n(
          "Down %d point since the last audit.",
          "Down %d points since the last audit.",
          size,
          "foundhint-local-seo",
        ),
        size,
      );
}

/**
 * The stored score, how it moved, and what it is made of.
 *
 * @param {Object}   props
 * @param {Object}   props.audit   The stored run.
 * @param {Object[]} props.history Finished runs, newest first.
 */
export function ScoreCard({ audit, history }) {
  const band = bandOf(audit.score_band);
  const change = changeText(changeSince(audit, history));

  return (
    <Panel
      id="audit-score"
      icon={GaugeIcon}
      title={__("Score", "foundhint-local-seo")}
      description={sprintf(
        /* translators: %s: e.g. "2 hours ago". */
        __("Last audit %s", "foundhint-local-seo"),
        relativeTime(audit.completed_at),
      )}
      bodyClassName="fhint:items-center fhint:gap-x-10 fhint:gap-y-6 fhint:lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)]"
    >
      <div className="fhint:flex fhint:items-center fhint:gap-5">
        <ScoreRing score={audit.score} tone={band.tone} />
        <div className="fhint:grid fhint:min-w-0 fhint:gap-1">
          <strong className="fhint:text-base">{band.label}</strong>
          <span className={help}>
            {sprintf(
              /* translators: 1: checks passed, 2: checks run. */
              __("%1$d of %2$d checks passed.", "foundhint-local-seo"),
              audit.issues_passed,
              audit.rules_run,
            )}
          </span>
          {change ? <span className={help}>{change}</span> : null}
        </div>
      </div>

      <CategoryScores scores={audit.category_scores ?? {}} />
    </Panel>
  );
}

export default ScoreCard;
