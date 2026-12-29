import { Switch } from "@/components/ui/switch";
import { focus } from "@/pages/profile/styles";
import { __, _n, sprintf } from "@wordpress/i18n";
import { cn } from "cn";
import { ChevronDownIcon } from "lucide-react";
import { serviceMetaLine } from "../../../lib/service";
import StatusDot from "../../shared/StatusDot";
import { BADGES, pill } from "../../styles";
import ReorderControls from "./ReorderControls";
import ServiceChecks from "./ServiceChecks";

/**
 * One service in the list: drag handle and up/down, its name and details
 * (opens the editor), its checks, and a switch that publishes at once.
 *
 * Dragging is the mouse's way to reorder; the arrows are everyone's.
 *
 * @param {Object}   props
 * @param {Object}   props.service
 * @param {boolean}  props.first, props.last  Position, for the arrows.
 * @param {boolean}  props.current   Open in the editor.
 * @param {boolean}  props.expanded  Its checks are shown.
 * @param {boolean}  props.dragged   Being dragged.
 * @param {boolean}  props.locked
 * @param {Object}   props.drag      Drag handlers for the row.
 * @param {Function} props.onMove    Receives -1 (up) or 1 (down).
 * @param {Function} props.onPick
 * @param {Function} props.onExpand
 * @param {Function} props.onToggle  Receives the new on/off.
 */
export function ServiceRow({
  service,
  first,
  last,
  current,
  expanded,
  dragged,
  locked,
  drag,
  onMove,
  onPick,
  onExpand,
  onToggle,
}) {
  const on = service.status !== "inactive";
  const checks = service.warnings ?? [];
  const name = service.name;

  return (
    <li
      draggable={!locked}
      {...drag}
      className={cn(
        "fhint:m-0 fhint:border-b fhint:border-b-border fhint:last:border-b-0",
        current
          ? "fhint:bg-notice fhint:shadow-[inset_3px_0_0_var(--primary)]"
          : "fhint:bg-card fhint:hover:bg-muted/50",
        dragged && "fhint:opacity-50",
      )}
    >
      <div className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-3 fhint:px-5 fhint:py-3.5">
        {locked ? null : (
          <ReorderControls
            name={name}
            first={first}
            last={last}
            onMove={onMove}
          />
        )}

        <button
          type="button"
          onClick={onPick}
          aria-current={current ? "true" : undefined}
          className={cn(
            "fhint:grid fhint:min-w-0 fhint:flex-[1_1_180px] fhint:cursor-pointer fhint:gap-0.5 fhint:border-0 fhint:bg-transparent fhint:p-0 fhint:text-left fhint:text-foreground",
            focus,
          )}
        >
          <span className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-1.5">
            <strong className="fhint:text-sm">{name}</strong>
            {service.from_google ? (
              <span className={cn(pill, BADGES.google)}>
                {__("From Google", "foundhint-local-seo")}
              </span>
            ) : null}
          </span>
          <span className="fhint:truncate fhint:text-sm fhint:text-muted-strong">
            {serviceMetaLine(service)}
          </span>
        </button>

        {on && checks.length ? (
          <button
            type="button"
            aria-expanded={expanded}
            onClick={onExpand}
            className={cn(
              "fhint:inline-flex fhint:cursor-pointer fhint:items-center fhint:gap-1 fhint:border-0 fhint:bg-transparent fhint:p-0 fhint:text-sm fhint:font-semibold fhint:text-warning-foreground fhint:hover:underline",
              focus,
            )}
          >
            {sprintf(
              /* translators: %d: number of things to check. */
              _n(
                "%d to check",
                "%d to check",
                checks.length,
                "foundhint-local-seo",
              ),
              checks.length,
            )}
            <ChevronDownIcon
              aria-hidden="true"
              className={cn(
                "fhint:size-3.5 fhint:transition-transform",
                expanded && "fhint:rotate-180",
              )}
            />
          </button>
        ) : null}

        <span className="fhint:hidden fhint:w-19 fhint:sm:inline">
          <StatusDot tone={on ? "ok" : "quiet"}>
            {on
              ? __("Active", "foundhint-local-seo")
              : __("Inactive", "foundhint-local-seo")}
          </StatusDot>
        </span>
        <Switch
          className="fhint:ml-auto"
          checked={on}
          disabled={locked}
          onCheckedChange={onToggle}
          aria-label={sprintf(
            /* translators: %s: service name. */
            __("Publish %s", "foundhint-local-seo"),
            name,
          )}
        />
      </div>

      {expanded && on && checks.length ? (
        <ServiceChecks checks={checks} />
      ) : null}
    </li>
  );
}

export default ServiceRow;
