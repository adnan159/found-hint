import { useId } from "react";
import { __, sprintf } from "@wordpress/i18n";
import { cn } from "cn";
import { PlugIcon } from "lucide-react";
import { VERDICTS, pluginNote, pluginRows } from "../../lib/plugins";
import PanelHeading from "../shared/PanelHeading";
import StatusDot from "../shared/StatusDot";
import { muted, panel, primaryAction } from "../styles";

/**
 * The SEO plugins FoundHint works with, and which also print schema here.
 *
 * @param {Object}   props
 * @param {Object[]} props.plugins
 * @param {boolean}  props.checking
 * @param {Function} props.onCheck  Check the site again.
 */
export function PluginList({ plugins, checking, onCheck }) {
  const titleId = useId();
  const conflicts = plugins.filter((plugin) =>
    ["duplicate", "maybe"].includes(plugin.verdict),
  );

  return (
    <section aria-labelledby={titleId} className={cn(panel, "fhint:min-w-0")}>
      <PanelHeading
        id={titleId}
        icon={PlugIcon}
        title={__("Works with your SEO plugin", "foundhint-local-seo")}
        description={__(
          "FoundHint checks for these so your site never shows two copies of the same schema.",
          "foundhint-local-seo",
        )}
        aside={
          <StatusDot tone={conflicts.length ? "warn" : "ok"}>
            {conflicts.length
              ? sprintf(
                  /* translators: %d: plugins to sort out. */
                  __("%d to sort out", "foundhint-local-seo"),
                  conflicts.length,
                )
              : __("No duplicates", "foundhint-local-seo")}
          </StatusDot>
        }
      />
      <ul className="fhint:m-0 fhint:list-none fhint:p-0">
        {pluginRows(plugins).map((plugin) => {
          const [text, tone] = VERDICTS[plugin.verdict] ?? VERDICTS.none;

          return (
            <li
              key={plugin.id}
              className="fhint:m-0 fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-3 fhint:border-b fhint:border-b-border fhint:px-5.5 fhint:py-3.5 fhint:last:border-b-0"
            >
              <span className="fhint:grid fhint:min-w-0 fhint:flex-1 fhint:gap-0.5">
                <strong className="fhint:text-sm">{plugin.name}</strong>
                <span className={muted}>{pluginNote(plugin)}</span>
              </span>
              <StatusDot tone={tone}>{text()}</StatusDot>
            </li>
          );
        })}
      </ul>
      {conflicts.some((plugin) => plugin.id === "yoast") ? (
        <div className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-3 fhint:border-t fhint:border-t-warning-border fhint:bg-warning fhint:px-5.5 fhint:py-3.5 fhint:text-sm fhint:text-warning-foreground">
          <span className="fhint:min-w-0 fhint:flex-[1_1_320px]">
            <strong>
              {__(
                "Yoast SEO also adds business schema.",
                "foundhint-local-seo",
              )}
            </strong>{" "}
            {__(
              "In WordPress, open Yoast SEO → Settings → Site representation and switch off Local business details. Your other Yoast settings stay as they are.",
              "foundhint-local-seo",
            )}
          </span>
          <button
            type="button"
            onClick={onCheck}
            disabled={checking}
            className={primaryAction}
          >
            {checking
              ? __("Checking…", "foundhint-local-seo")
              : __("I've Switched It Off, Check Again", "foundhint-local-seo")}
          </button>
        </div>
      ) : null}
    </section>
  );
}

export default PluginList;
