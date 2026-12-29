import { useId } from "react";
import { __, sprintf } from "@wordpress/i18n";
import { cn } from "cn";
import { NetworkIcon } from "lucide-react";
import useWebsiteSchema from "../../hooks/useWebsiteSchema";
import { ROW_OWNERS, websiteRows } from "../../lib/websiteRows";
import SchemaSkeleton from "../shared/SchemaSkeleton";
import SaveBar from "../shared/SaveBar";
import { groupHead, muted, panel, panelHeader, panelTitle } from "../styles";
import WebsiteRow, { COLUMNS } from "./WebsiteRow";

/**
 * 05 Website structure (design C): what the site is, what each page is for,
 * and how pages connect — each row on or off, About and Contact on the page
 * chosen (suggested from its address until confirmed).
 *
 * @param {Object}   props
 * @param {boolean}  props.live          FoundHint prints on the site.
 * @param {Function} props.onDirtyChange Report unsaved changes.
 * @param {Object}   props.saveRef       Save / discard for the guard.
 */
export function WebsiteTab({ live, onDirtyChange, saveRef }) {
  const titleId = useId();
  const site = useWebsiteSchema({ onDirtyChange, saveRef });
  const { state } = site;
  const rows = websiteRows();

  if (!state) {
    return site.loading ? <SchemaSkeleton shape="list" /> : null;
  }

  return (
    <section aria-labelledby={titleId} className={cn(panel, "fhint:min-w-0")}>
      <div className={panelHeader}>
        <span
          aria-hidden="true"
          className="fhint:grid fhint:size-5.5 fhint:flex-none fhint:place-items-center fhint:text-muted-strong"
        >
          <NetworkIcon className="fhint:size-4" />
        </span>
        <span className="fhint:grid fhint:min-w-0 fhint:flex-1 fhint:gap-1">
          <h2 id={titleId} className={panelTitle}>
            {__("Website structure", "foundhint-local-seo")}
          </h2>
          <span className={muted}>
            {sprintf(
              /* translators: 1: parts switched on, 2: all parts. */
              __("%1$d of %2$d on", "foundhint-local-seo"),
              rows.filter((item) => site.row(item.key).enabled).length,
              rows.length,
            )}
          </span>
        </span>
      </div>

      <div
        aria-hidden="true"
        className="fhint:hidden fhint:border-b fhint:border-b-border fhint:bg-muted/50 fhint:py-2.5 fhint:lg:block"
      >
        <div className={cn(COLUMNS, groupHead)}>
          <span>{__("Schema", "foundhint-local-seo")}</span>
          <span>{__("Added to", "foundhint-local-seo")}</span>
          <span className="fhint:text-right">
            {__("Status", "foundhint-local-seo")}
          </span>
        </div>
      </div>

      <ul className="fhint:m-0 fhint:list-none fhint:p-0">
        {rows.map((item) => {
          const value = site.row(item.key);
          const owner = state.owners?.[ROW_OWNERS[item.key]];

          return (
            <WebsiteRow
              key={item.key}
              item={item}
              value={value}
              name={
                item.key === "website" && state.website?.default_name
                  ? state.website.name || state.website.default_name
                  : ""
              }
              taken={Boolean(owner && owner !== "fhint")}
              pages={site.pages}
              error={site.errors[`${item.key}.post_id`]}
              saving={site.saving}
              onPage={(id) => site.set(item.key, { post_id: id })}
              onConfirm={() => site.confirmPage(item, value)}
              onToggle={(next) => site.toggle(item, value, next)}
            />
          );
        })}
      </ul>

      {/* The last row's line already closes the list. */}
      <div className="fhint:*:border-t-0">
        <SaveBar
          dirty={site.dirty}
          saving={site.saving}
          status="active"
          live={live}
          onSave={site.onSave}
        />
      </div>
    </section>
  );
}

export default WebsiteTab;
