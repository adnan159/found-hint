import { useId } from "react";
import { __ } from "@wordpress/i18n";
import { PanelTopIcon } from "lucide-react";
import { cn } from "cn";
import Hint from "@/components/Hint";
import { Switch } from "@/components/ui/switch";
import StatusDot from "../shared/StatusDot";
import {
  label,
  muted,
  panel,
  panelHeader,
  panelTitle,
  select,
} from "../styles";
import LiveCheck from "./LiveCheck";
import OutputSample from "./OutputSample";

/**
 * Whether FoundHint adds schema to the site, where in the page, and a check
 * that it is really there.
 *
 * @param {Object}   props
 * @param {Object}   props.output   `GET schema/settings`.
 * @param {boolean}  props.saving
 * @param {boolean}  props.checking
 * @param {Function} props.onUpdate `(changes, message)`: save at once.
 * @param {Function} props.onCheck
 */
export function HeaderOutput({ output, saving, checking, onUpdate, onCheck }) {
  const ids = useId();
  const on = output.enabled;

  return (
    <section className={cn(panel, "fhint:min-w-0")}>
      <div className={panelHeader}>
        <span
          aria-hidden="true"
          className="fhint:grid fhint:size-5.5 fhint:flex-none fhint:place-items-center fhint:text-muted-strong"
        >
          <PanelTopIcon className="fhint:size-4" />
        </span>
        <span className="fhint:grid fhint:min-w-0 fhint:flex-[1_1_220px] fhint:gap-1">
          <span className="fhint:flex fhint:items-center fhint:gap-2">
            <h2 id={`${ids}-header`} className={panelTitle}>
              {__("Add to my site header", "foundhint-local-seo")}
            </h2>
            <Hint
              about={__("Add to my site header", "foundhint-local-seo")}
              text={__(
                "One switch for all of it: FoundHint adds every schema you turned on to your pages as JSON-LD. Off, nothing is added.",
                "foundhint-local-seo",
              )}
            />
          </span>
          <span className={muted}>
            {__(
              "FoundHint prints every schema you set up into the pages you picked. Nothing to copy or paste.",
              "foundhint-local-seo",
            )}
          </span>
        </span>
        <StatusDot tone={on ? "ok" : "quiet"}>
          {on
            ? __("On", "foundhint-local-seo")
            : __("Off", "foundhint-local-seo")}
        </StatusDot>
        <Switch
          checked={on}
          disabled={saving}
          onCheckedChange={(next) =>
            onUpdate(
              { enabled: next },
              next
                ? __(
                    "Schema is added to your site again.",
                    "foundhint-local-seo",
                  )
                : __(
                    "Automatic output is off. Nothing is added to your site.",
                    "foundhint-local-seo",
                  ),
            )
          }
          aria-labelledby={`${ids}-header`}
        />
      </div>

      {on ? (
        <div className="fhint:grid fhint:gap-4.5 fhint:p-5 fhint:md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="fhint:grid fhint:content-start fhint:gap-3">
            <div className="fhint:grid fhint:gap-1.5">
              <label htmlFor={`${ids}-hook`} className={label}>
                {__("Where in the page", "foundhint-local-seo")}
              </label>
              <select
                id={`${ids}-hook`}
                value={output.placement}
                disabled={saving}
                onChange={(event) =>
                  onUpdate(
                    { placement: event.target.value },
                    __("Saved.", "foundhint-local-seo"),
                  )
                }
                aria-describedby={`${ids}-hook-hint`}
                className={select("open")}
              >
                <option value="head">
                  {__("Inside <head> (recommended)", "foundhint-local-seo")}
                </option>
                <option value="footer">
                  {__("Just before </body>", "foundhint-local-seo")}
                </option>
              </select>
              <span id={`${ids}-hook-hint`} className={muted}>
                {__(
                  "Search engines read both. Use the second only if your theme strips extra code from the head.",
                  "foundhint-local-seo",
                )}
              </span>
            </div>

            <LiveCheck
              result={output.check}
              checking={checking}
              onCheck={onCheck}
            />
          </div>

          <OutputSample placement={output.placement} />
        </div>
      ) : (
        <p className={cn(muted, "fhint:m-0 fhint:px-5 fhint:py-4")}>
          {__(
            "Automatic output is off. Copy each schema from its section and paste it into your pages, or switch this on and FoundHint handles it.",
            "foundhint-local-seo",
          )}
        </p>
      )}
    </section>
  );
}

export default HeaderOutput;
