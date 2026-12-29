import { __, sprintf } from "@wordpress/i18n";
import { LayersIcon, LockIcon } from "lucide-react";
import { cn } from "cn";
import { Switch } from "@/components/ui/switch";
import EditorSection from "../services/editor/EditorSection";
import StatusDot from "../shared/StatusDot";
import { muted } from "../styles";

/**
 * What the branch takes from the brand when it has none of its own, and
 * what always comes from its own Google profile.
 *
 * @param {Object}   props
 * @param {Object}   props.state  The branch's state.
 * @param {Object}   props.draft
 * @param {Function} props.set    Change the draft.
 * @param {boolean}  props.locked
 */
export function BranchInheritSection({ state, draft, set, locked }) {
  const inherit = { ...state.inherit, ...(draft.inherit ?? {}) };
  const values = state.inherit_values ?? {};

  return (
    <EditorSection
      icon={LayersIcon}
      title={__("Inherit from brand", "foundhint-local-seo")}
    >
      <div className="fhint:border fhint:border-border">
        {[
          [
            "logo",
            __("Logo", "foundhint-local-seo"),
            values.logo
              ? sprintf(
                  /* translators: %s: a file name. */
                  __("%s, from 02 Main business", "foundhint-local-seo"),
                  values.logo,
                )
              : __("No logo set yet", "foundhint-local-seo"),
          ],
          [
            "social",
            __("Social profiles", "foundhint-local-seo"),
            values.social || __("No profiles yet", "foundhint-local-seo"),
          ],
          [
            "price",
            __("Price range", "foundhint-local-seo"),
            values.price
              ? sprintf(
                  /* translators: %s: e.g. "$$". */
                  __("%s, from 02 Main business", "foundhint-local-seo"),
                  values.price,
                )
              : __("No price range set yet", "foundhint-local-seo"),
          ],
        ].map(([key, text, value]) => {
          const on = inherit[key] !== false;

          return (
            <div
              key={key}
              className="fhint:flex fhint:items-center fhint:gap-3 fhint:border-b fhint:border-b-border fhint:px-3.5 fhint:py-2.5 fhint:last:border-b-0"
            >
              <span className="fhint:grid fhint:min-w-0 fhint:flex-1 fhint:gap-0.5">
                <strong className="fhint:text-sm">{text}</strong>
                <span className={cn(muted, "fhint:truncate")}>{value}</span>
              </span>
              <StatusDot tone={on ? "ok" : "quiet"}>
                {on
                  ? __("Inherited", "foundhint-local-seo")
                  : __("Not used", "foundhint-local-seo")}
              </StatusDot>
              <Switch
                checked={on}
                disabled={locked}
                onCheckedChange={(next) =>
                  set({ inherit: { ...(draft.inherit ?? {}), [key]: next } })
                }
                aria-label={sprintf(
                  /* translators: %s: e.g. "logo". */
                  __("Inherit %s from brand", "foundhint-local-seo"),
                  text.toLowerCase(),
                )}
              />
            </div>
          );
        })}
      </div>
      <div className="fhint:grid fhint:gap-2 fhint:border fhint:border-border fhint:bg-muted/50 fhint:px-3.5 fhint:py-3">
        <div className="fhint:flex fhint:flex-wrap fhint:gap-1.5">
          {[
            __("Name", "foundhint-local-seo"),
            __("Phone", "foundhint-local-seo"),
            __("Address", "foundhint-local-seo"),
            __("Geo", "foundhint-local-seo"),
            __("Hours", "foundhint-local-seo"),
            __("Images", "foundhint-local-seo"),
          ].map((item) => (
            <span
              key={item}
              className="fhint:inline-flex fhint:items-center fhint:gap-1.5 fhint:border fhint:border-border fhint:bg-card fhint:px-2.5 fhint:py-1 fhint:text-sm fhint:text-muted-strong"
            >
              <LockIcon aria-hidden="true" className="fhint:size-3" />
              {item}
            </span>
          ))}
        </div>
        <span className={muted}>
          {__(
            "Always from this location's Google profile, never from the brand.",
            "foundhint-local-seo",
          )}
        </span>
      </div>
    </EditorSection>
  );
}

export default BranchInheritSection;
