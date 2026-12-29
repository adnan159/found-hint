import { __, _n, sprintf } from "@wordpress/i18n";
import { Settings2Icon, ZapIcon } from "lucide-react";
import ActionButton from "@/components/ActionButton";
import ExternalAction from "@/components/ExternalAction";
import Panel from "@/components/Panel";
import SoonTag from "@/components/SoonTag";
import { Switch } from "@/components/ui/switch";
import { upgradeUrl } from "@/lib/pro";

/**
 * Auto-reply, as one row above the reviews: what it does, how many replies
 * it has sent, Set Up, and the switch — which saves at once. Drawn as
 * Posts' blog sharing. Without FoundHint Premium it says what auto-reply
 * does and links to Premium.
 *
 * @param {Object}   props
 * @param {Object}   props.autoReply From `useAutoReply()`.
 * @param {Function} props.onSetUp   Open the setup dialog.
 */
export function AutoReplyBand({ autoReply, onSetUp }) {
  const { available, state, toggle, saving } = autoReply;
  const on = Boolean(state?.on);
  const sent = state?.sent ?? 0;

  return (
    <Panel
      icon={ZapIcon}
      title={__("Auto-reply", "foundhint-local-seo")}
      after={available ? null : <SoonTag kind="pro" />}
      description={
        on
          ? __(
              "FoundHint is replying to new reviews using your choices for each star rating.",
              "foundhint-local-seo",
            )
          : __(
              "Choose a template for each star rating, then switch it on.",
              "foundhint-local-seo",
            )
      }
      actions={
        available ? (
          <>
            <span className="fhint:text-sm fhint:font-semibold fhint:text-muted-strong">
              {sprintf(
                /* translators: %d: replies auto-reply has sent. */
                _n(
                  "%d reply sent",
                  "%d replies sent",
                  sent,
                  "foundhint-local-seo",
                ),
                sent,
              )}
            </span>
            <ActionButton variant="outline" onClick={onSetUp} disabled={!state}>
              <Settings2Icon aria-hidden="true" className="fhint:size-3.5" />
              {__("Set Up", "foundhint-local-seo")}
            </ActionButton>
            <span className="fhint:inline-flex fhint:items-center fhint:gap-2 fhint:text-sm fhint:font-semibold">
              <Switch
                checked={on}
                disabled={!state || saving}
                onCheckedChange={toggle}
                aria-label={__("Auto-reply", "foundhint-local-seo")}
              />
              {on
                ? __("On", "foundhint-local-seo")
                : __("Off", "foundhint-local-seo")}
            </span>
          </>
        ) : (
          <ExternalAction href={upgradeUrl()}>
            {__("Unlock with Premium", "foundhint-local-seo")}
          </ExternalAction>
        )
      }
    />
  );
}

export default AutoReplyBand;
