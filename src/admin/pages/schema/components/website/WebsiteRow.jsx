import { __, sprintf } from "@wordpress/i18n";
import { cn } from "cn";
import { Switch } from "@/components/ui/switch";
import StatusDot from "../shared/StatusDot";
import { muted } from "../styles";
import PageField from "./PageField";

/** The columns, shared with the heading row; one under the other on phones. */
export const COLUMNS =
  "fhint:grid fhint:grid-cols-[minmax(0,1fr)_auto] fhint:gap-x-5 fhint:gap-y-3 fhint:px-5.5 fhint:lg:grid-cols-[minmax(0,1fr)_minmax(0,260px)_96px]";

/**
 * One part of the website's structure: what it is, where it is added, and
 * the switch that adds it at once.
 *
 * @param {Object}   props
 * @param {Object}   props.item     From `websiteRows`.
 * @param {Object}   props.value    Its state, unsaved changes included.
 * @param {string}   [props.name]   The website's name, on its own row.
 * @param {boolean}  props.taken    An SEO plugin publishes this type.
 * @param {Object[]} props.pages
 * @param {string}   [props.error]
 * @param {boolean}  props.saving
 * @param {Function} props.onPage   Receives a post id.
 * @param {Function} props.onConfirm Save the page found; resolves to success.
 * @param {Function} props.onToggle Receives the new on/off.
 */
export function WebsiteRow({
  item,
  value,
  name,
  taken,
  pages,
  error,
  saving,
  onPage,
  onConfirm,
  onToggle,
}) {
  const on = Boolean(value.enabled);

  return (
    <li
      className={cn(
        COLUMNS,
        "fhint:m-0 fhint:items-center fhint:border-b fhint:border-b-border fhint:py-4",
      )}
    >
      <span className="fhint:col-span-full fhint:grid fhint:min-w-0 fhint:gap-0.5 fhint:lg:col-span-1">
        <span className="fhint:flex fhint:flex-wrap fhint:items-baseline fhint:gap-x-2">
          <strong className="fhint:text-sm">{item.label}</strong>
          <code className="fhint:m-0 fhint:bg-transparent fhint:p-0 fhint:font-mono fhint:text-[12px] fhint:text-muted-strong">
            {item.type}
          </code>
        </span>
        <span className={muted}>{item.desc}</span>
        {name ? (
          <span className={muted}>
            {sprintf(
              /* translators: %s: the website's name. */
              __("Its name: %s.", "foundhint-local-seo"),
              name,
            )}
          </span>
        ) : null}
        {taken ? (
          <span className="fhint:text-sm fhint:font-semibold fhint:text-warning-foreground">
            {__(
              "Your SEO plugin publishes this type (Settings → Who publishes it), so FoundHint leaves it out.",
              "foundhint-local-seo",
            )}
          </span>
        ) : null}
      </span>

      {item.page ? (
        <PageField
          label={item.label}
          pages={pages}
          value={value.post_id || (on ? value.suggested : 0) || 0}
          on={on}
          found={Boolean(on && !value.post_id && value.suggested)}
          error={error}
          saving={saving}
          onChange={onPage}
          onConfirm={onConfirm}
        />
      ) : (
        <span className={cn("fhint:text-sm", !on && "fhint:text-muted-strong")}>
          {on ? item.where : __("Not added", "foundhint-local-seo")}
        </span>
      )}

      <span className="fhint:flex fhint:items-center fhint:justify-end fhint:gap-3">
        <StatusDot tone={on ? "ok" : "quiet"}>
          {on
            ? __("On", "foundhint-local-seo")
            : __("Off", "foundhint-local-seo")}
        </StatusDot>
        <Switch
          checked={on}
          disabled={saving}
          onCheckedChange={onToggle}
          aria-label={sprintf(
            /* translators: %s: e.g. "WebSite". */
            __("%s schema", "foundhint-local-seo"),
            item.type,
          )}
        />
      </span>
    </li>
  );
}

export default WebsiteRow;
