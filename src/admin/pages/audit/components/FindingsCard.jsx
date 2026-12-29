import { __, _n, sprintf } from "@wordpress/i18n";
import { CircleCheckIcon, EyeOffIcon, WrenchIcon } from "lucide-react";
import Panel from "@/components/Panel";
import { help } from "@/pages/profile/styles";
import FindingRow from "./FindingRow";

const LIST = "fhint:m-0 fhint:list-none fhint:p-0";

/**
 * What to fix, most urgent first, and under it what was ignored.
 *
 * @param {Object} props
 * @param {Object} props.view From `useAudit`.
 */
export function FindingsCard({ view }) {
  const { open, ignored, busyId, findingsRef } = view;
  const row = (issue) => ({
    issue,
    busy: busyId === issue.id,
    disabled: busyId !== null,
  });

  return (
    <>
      <Panel
        id="audit-findings"
        icon={WrenchIcon}
        title={__("What to fix", "foundhint-local-seo")}
        description={
          open.length
            ? sprintf(
                /* translators: %d: number of findings. */
                _n(
                  "%d thing to look at",
                  "%d things to look at, most urgent first",
                  open.length,
                  "foundhint-local-seo",
                ),
                open.length,
              )
            : __("Nothing outstanding", "foundhint-local-seo")
        }
        bodyClassName="fhint:block fhint:p-0"
      >
        <div
          ref={findingsRef}
          tabIndex={-1}
          role="group"
          aria-label={__("What to fix", "foundhint-local-seo")}
          className="fhint:outline-none"
        >
          {open.length ? (
            <ul className={LIST}>
              {open.map((issue) => (
                <FindingRow
                  key={issue.id}
                  {...row(issue)}
                  onFix={view.onFix}
                  onIgnore={view.onIgnore}
                />
              ))}
            </ul>
          ) : (
            <p className="fhint:m-0 fhint:flex fhint:items-center fhint:gap-2.5 fhint:px-5.5 fhint:py-5 fhint:text-sm">
              <CircleCheckIcon
                aria-hidden="true"
                className="fhint:size-4.5 fhint:flex-none fhint:text-success"
              />
              {ignored.length
                ? __(
                    "Nothing left to fix, apart from what you ignored.",
                    "foundhint-local-seo",
                  )
                : __(
                    "Nothing left to fix from the last audit.",
                    "foundhint-local-seo",
                  )}
            </p>
          )}
        </div>
      </Panel>

      {ignored.length ? (
        <Panel
          icon={EyeOffIcon}
          title={__("Ignored", "foundhint-local-seo")}
          description={
            <span className={help}>
              {__(
                "Still counted in the score. The next audit lists them again.",
                "foundhint-local-seo",
              )}
            </span>
          }
          bodyClassName="fhint:block fhint:p-0"
        >
          <ul className={LIST}>
            {ignored.map((issue) => (
              <FindingRow
                key={issue.id}
                {...row(issue)}
                onRestore={view.onRestore}
              />
            ))}
          </ul>
        </Panel>
      ) : null}
    </>
  );
}

export default FindingsCard;
