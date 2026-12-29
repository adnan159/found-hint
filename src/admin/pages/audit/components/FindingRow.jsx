import { __, sprintf } from "@wordpress/i18n";
import { WrenchIcon } from "lucide-react";
import { Link } from "react-router";
import { cn } from "cn";
import { Spinner } from "@/components/ui/spinner";
import { dialogButton, primaryAction } from "@/lib/panelStyles";
import { help, tag, tagTones } from "@/pages/profile/styles";
import { fixLink, severityOf } from "../lib/audit";

/**
 * One finding: how urgent it is, what is wrong, what to do, and the button
 * that does it — or opens the screen where it is done.
 *
 * @param {Object}   props
 * @param {Object}   props.issue
 * @param {boolean}  props.busy        This row is being changed.
 * @param {boolean}  props.disabled    Any row is.
 * @param {Function} [props.onFix]
 * @param {Function} [props.onIgnore]
 * @param {Function} [props.onRestore] On an ignored finding, in place of both.
 */
export function FindingRow({
  issue,
  busy,
  disabled,
  onFix,
  onIgnore,
  onRestore,
}) {
  const severity = severityOf(issue.severity);
  const link = issue.fixable ? null : fixLink(issue.rule_id);
  const { found, expected } = issue.context ?? {};
  // Twenty buttons say "Ignore": each is read out with its finding.
  const about = <span className="fhint:sr-only">{`: ${issue.message}`}</span>;

  return (
    <li className="fhint:m-0 fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-x-5 fhint:gap-y-3 fhint:border-b fhint:border-b-border fhint:px-5.5 fhint:py-4 fhint:last:border-b-0">
      <div className="fhint:grid fhint:min-w-0 fhint:flex-[1_1_320px] fhint:gap-1">
        <span className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-2">
          <strong className="fhint:text-sm">{issue.message}</strong>
          <span className={cn(tag, tagTones[severity.tone])}>
            {severity.label}
          </span>
        </span>
        {issue.recommendation ? (
          <span className={help}>{issue.recommendation}</span>
        ) : null}
        {found && expected ? (
          <span className={cn(help, "fhint:break-words")}>
            {sprintf(
              /* translators: 1: value here, 2: value on Google. */
              __("Here: %1$s · Google: %2$s", "foundhint-local-seo"),
              found,
              expected,
            )}
          </span>
        ) : null}
      </div>

      <div className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-2">
        {onRestore ? (
          <button
            type="button"
            onClick={() => onRestore(issue.id)}
            disabled={disabled}
            className={dialogButton}
          >
            {__("Restore", "foundhint-local-seo")}
            {about}
          </button>
        ) : (
          <>
            {issue.fixable ? (
              <button
                type="button"
                onClick={() => onFix(issue.id)}
                disabled={disabled}
                className={primaryAction}
              >
                {busy ? (
                  <Spinner className="fhint:size-3.5" />
                ) : (
                  <WrenchIcon aria-hidden="true" className="fhint:size-3.5" />
                )}
                {__("Fix This", "foundhint-local-seo")}
                {about}
              </button>
            ) : link ? (
              <Link
                to={link.to}
                className={cn(dialogButton, "fhint:text-foreground!")}
              >
                {link.label}
                {about}
              </Link>
            ) : null}
            <button
              type="button"
              onClick={() => onIgnore(issue.id)}
              disabled={disabled}
              className={dialogButton}
            >
              {__("Ignore", "foundhint-local-seo")}
              {about}
            </button>
          </>
        )}
      </div>
    </li>
  );
}

export default FindingRow;
