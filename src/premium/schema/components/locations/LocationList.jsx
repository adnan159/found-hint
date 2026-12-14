import { useState } from "react";
import { __, _n, sprintf } from "@wordpress/i18n";
import {
  EllipsisIcon,
  ExternalLinkIcon,
  MapPinIcon,
  PlusIcon,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { errorMessage } from "@/lib/errors";
import { focusRing as focus } from "@/lib/fieldStyles";
import { useRefreshFromGoogleMutation } from "@/store/api/profileApi";
import {
  useFoundLocationsMutation,
  useSaveLocationSchemaMutation,
  useSetLocationRoleMutation,
} from "@premium/store/schemaManagerApi";
import { relative } from "../../lib/schema";
import {
  BADGE,
  DOTS,
  ROLES,
  STATUSES,
  TONES,
  issueText,
  issuesTone,
  rosterSummary,
} from "../../lib/locations";
import LocationSetup from "./LocationSetup";
import SeparatePanel from "./SeparatePanel";
import { panelTitle } from "../styles";

// The design's columns: location, role, page, output, warnings, actions.
const COLUMNS =
  "fhint:grid fhint:min-w-[920px] fhint:grid-cols-[minmax(0,2.3fr)_100px_minmax(0,1.5fr)_140px_minmax(0,1.3fr)_250px] fhint:gap-3.5";
const TEXT_LINK = cn(
  "fhint:cursor-pointer fhint:border-0 fhint:bg-transparent fhint:px-1 fhint:py-1.5 fhint:text-[13px] fhint:font-bold fhint:text-[#D8521F]",
  focus,
);
const BOX_BUTTON = cn(
  "fhint:cursor-pointer fhint:border fhint:border-[#d7d3d3] fhint:bg-white fhint:px-[11px] fhint:py-1.5 fhint:text-[12.5px] fhint:font-bold fhint:whitespace-nowrap fhint:text-[#201e1d] fhint:hover:bg-[#f8f4f4]",
  focus,
);
const PILL_BUTTON = cn(
  "fhint:inline-flex fhint:cursor-pointer fhint:items-center fhint:gap-[7px] fhint:rounded-full fhint:border fhint:border-[#d7d3d3] fhint:bg-white fhint:px-[15px] fhint:py-2 fhint:text-[13px] fhint:font-bold fhint:text-[#201e1d] fhint:hover:bg-[#f8f4f4] fhint:disabled:opacity-60",
  focus,
);
const ORANGE = cn(
  "fhint:inline-flex fhint:cursor-pointer fhint:items-center fhint:gap-[7px] fhint:border-0 fhint:bg-[#FF6B35] fhint:px-[15px] fhint:py-[9px] fhint:text-[13px] fhint:font-bold fhint:text-white fhint:hover:bg-[#E85A25] fhint:disabled:opacity-60",
  focus,
);

function Badge({ tone, dot, children }) {
  return (
    <span className={cn(BADGE, TONES[tone])}>
      {dot ? (
        <span
          aria-hidden="true"
          className={cn(
            "fhint:size-[7px] fhint:rounded-full",
            DOTS[tone] ?? DOTS.quiet,
          )}
        />
      ) : null}
      {children}
    </span>
  );
}

/**
 * 03 Locations — the list (design B): every Google profile with its role,
 * its page, whether it is published, and what to check. Branches open in
 * the editor; the main business is edited in 02; a separate business has
 * its own website, so its schema is copied there.
 *
 * @param {Object}   props
 * @param {Object}   props.roster     `GET schema/locations/roster`.
 * @param {string}   props.syncedAt   When Google was last read (UTC).
 * @param {Function} props.onEdit     Open a branch in the editor.
 * @param {Function} props.onOpenMain Open 02 Main business.
 */
export function LocationList({ roster, syncedAt, onEdit, onOpenMain }) {
  const [setupOpen, setSetupOpen] = useState(false);
  const [separateId, setSeparateId] = useState(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [found, foundState] = useFoundLocationsMutation();
  const [setRole] = useSetLocationRoleMutation();
  const [saveBranch] = useSaveLocationSchemaMutation();
  const [refresh, refreshState] = useRefreshFromGoogleMutation();

  const rows = roster.rows ?? [];
  const single = roster.profiles <= 1;
  const separate = rows.find(
    (row) => row.id === separateId && row.role === "separate",
  );
  const syncLine = syncedAt
    ? sprintf(
        /* translators: %s: e.g. "2 days ago". */
        __("Synced from Google %s", "found-hint-premium"),
        relative(syncedAt),
      )
    : __("Not synced from Google yet", "found-hint-premium");

  const run = async (promise, done) => {
    try {
      await promise;
      if (done) {
        toast.success(done);
      }
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const refreshAll = () =>
    run(
      refresh({ locationId: 0 }).unwrap(),
      __("Refreshed from Google.", "found-hint-premium"),
    );

  const foundNames = (roster.found ?? []).map((item) => item.name);
  const foundSeparate = (roster.found ?? []).some(
    (item) => item.suggest === "separate",
  );

  // "Open" on a separate business: its own view, like a branch's editor —
  // details and actions on the left, its schema in the preview beside them.
  if (separate) {
    return (
      <SeparatePanel
        row={separate}
        onBack={() => setSeparateId(null)}
        onTreatAsBranch={() =>
          run(
            setRole({ id: separate.id, role: "branch" }).unwrap(),
            sprintf(
              /* translators: %s: a location. */
              __(
                "%s is a branch now. Give it a page to publish.",
                "found-hint-premium",
              ),
              separate.name,
            ),
          ).then(() => setSeparateId(null))
        }
      />
    );
  }

  return (
    <div className="fhint:grid fhint:min-w-0 fhint:grid-cols-[minmax(0,1fr)] fhint:gap-4">
      <section className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-3.5 fhint:border fhint:border-[#e6e3e3] fhint:bg-white fhint:px-5 fhint:py-3.5">
        <span
          aria-hidden="true"
          className="fhint:grid fhint:size-[34px] fhint:shrink-0 fhint:place-items-center fhint:bg-[#FFF1EB] fhint:text-[#D8521F]"
        >
          <MapPinIcon className="fhint:size-[18px]" />
        </span>
        <span className="fhint:grid fhint:min-w-0 fhint:flex-[1_1_360px] fhint:gap-0.5">
          <h2 className={panelTitle}>{rosterSummary(roster)}</h2>
          <span className="fhint:text-[12.5px] fhint:text-[#625e5e]">
            {syncLine}
          </span>
        </span>
        {single ? null : (
          <button
            type="button"
            onClick={() => setSetupOpen(true)}
            className={cn(TEXT_LINK, "fhint:px-0")}
          >
            {__("Run location setup", "found-hint-premium")}
          </button>
        )}
        <button
          type="button"
          onClick={refreshAll}
          disabled={refreshState.isLoading}
          className={PILL_BUTTON}
        >
          {refreshState.isLoading
            ? __("Refreshing…", "found-hint-premium")
            : __("Refresh from Google", "found-hint-premium")}
        </button>
      </section>

      {foundNames.length ? (
        <div
          role="status"
          className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-3.5 fhint:border fhint:border-[#FFC9AF] fhint:bg-[#FFF8F4] fhint:px-5 fhint:py-3.5 fhint:shadow-[inset_3px_0_0_#FF6B35]"
        >
          <span className="fhint:grid fhint:min-w-0 fhint:flex-[1_1_420px] fhint:gap-0.5">
            <strong className="fhint:text-[14.5px]">
              {sprintf(
                /* translators: %d: profiles found. */
                _n(
                  "%d more Google profile found",
                  "%d more Google profiles found",
                  foundNames.length,
                  "found-hint-premium",
                ),
                foundNames.length,
              )}
            </strong>
            <span className="fhint:text-[13px] fhint:leading-normal fhint:text-[#444141]">
              {foundSeparate
                ? sprintf(
                    /* translators: %s: profile names. */
                    __(
                      "%s. One has a website on another domain, so it may be a separate business — run location setup to choose, or generate branch schema for all of them.",
                      "found-hint-premium",
                    ),
                    foundNames.join(", "),
                  )
                : sprintf(
                    /* translators: %s: profile names. */
                    __(
                      "%s. Same website as yours, so FoundHint suggests making them branches.",
                      "found-hint-premium",
                    ),
                    foundNames.join(" and "),
                  )}
            </span>
          </span>
          <button
            type="button"
            disabled={foundState.isLoading}
            onClick={() =>
              run(
                found("dismiss").unwrap(),
                __(
                  "Hidden. They'll show again when another profile is found.",
                  "found-hint-premium",
                ),
              )
            }
            className={cn(
              TEXT_LINK,
              "fhint:px-1.5 fhint:py-2 fhint:text-[#625e5e]",
            )}
          >
            {__("Not now", "found-hint-premium")}
          </button>
          <button
            type="button"
            disabled={foundState.isLoading}
            onClick={async () => {
              try {
                const result = await found("generate").unwrap();

                toast.success(
                  sprintf(
                    /* translators: %d: branches generated. */
                    _n(
                      "Branch schema generated for %d location. Give it a page to publish.",
                      "Branch schema generated for %d locations. Give each one a page to publish.",
                      result.generated,
                      "found-hint-premium",
                    ),
                    result.generated,
                  ),
                );
              } catch (error) {
                toast.error(errorMessage(error));
              }
            }}
            className={ORANGE}
          >
            <PlusIcon aria-hidden="true" className="fhint:size-4" />
            {__("Generate branch schema", "found-hint-premium")}
          </button>
        </div>
      ) : null}

      {single ? (
        <section className="fhint:grid fhint:justify-items-start fhint:gap-3.5 fhint:border fhint:border-[#e6e3e3] fhint:bg-white fhint:px-8 fhint:py-9">
          <span
            aria-hidden="true"
            className="fhint:grid fhint:size-11 fhint:place-items-center fhint:bg-[#FFF1EB] fhint:text-[#D8521F]"
          >
            <MapPinIcon className="fhint:size-5" />
          </span>
          <h2 className="fhint:m-0 fhint:text-[19px] fhint:leading-snug fhint:font-bold">
            {__(
              "You have one location. Your main business schema covers it.",
              "found-hint-premium",
            )}
          </h2>
          <p className="fhint:m-0 fhint:max-w-[640px] fhint:text-[13.5px] fhint:leading-relaxed fhint:text-[#444141]">
            {sprintf(
              /* translators: %s: the main business. */
              __(
                "%s is described in 02 LocalBusiness schema. When you add another location to your Google Business Profile, FoundHint finds it here and creates branch schema linked to your business.",
                "found-hint-premium",
              ),
              rows[0]?.name ?? __("Your business", "found-hint-premium"),
            )}
          </p>
          <div className="fhint:flex fhint:flex-wrap fhint:gap-2.5">
            <button
              type="button"
              aria-expanded={helpOpen}
              onClick={() => setHelpOpen((open) => !open)}
              className={cn(
                "fhint:inline-flex fhint:cursor-pointer fhint:items-center fhint:gap-[7px] fhint:border fhint:border-[#201e1d] fhint:bg-white fhint:px-[15px] fhint:py-2 fhint:text-[13px] fhint:font-bold fhint:text-[#201e1d] fhint:hover:bg-[#f8f4f4]",
                focus,
              )}
            >
              <PlusIcon aria-hidden="true" className="fhint:size-4" />
              {helpOpen
                ? __("Hide steps", "found-hint-premium")
                : __("Add another location", "found-hint-premium")}
            </button>
            <button type="button" onClick={onOpenMain} className={TEXT_LINK}>
              {__("Open 02 LocalBusiness schema", "found-hint-premium")}
            </button>
          </div>
          {helpOpen ? (
            <div className="fhint:grid fhint:max-w-[640px] fhint:gap-2.5 fhint:border fhint:border-[#e6e3e3] fhint:bg-[#faf9f9] fhint:px-4 fhint:py-3.5">
              <span className="fhint:text-[13px] fhint:leading-relaxed">
                <strong>
                  {__(
                    "Add the location on Google first.",
                    "found-hint-premium",
                  )}
                </strong>{" "}
                {__(
                  "Create it in Google Business Profile with its own address and phone. FoundHint picks it up on the next refresh and suggests it as a branch.",
                  "found-hint-premium",
                )}
              </span>
              <span className="fhint:flex fhint:flex-wrap fhint:gap-2">
                <a
                  href="https://business.google.com/locations"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    "fhint:inline-flex fhint:items-center fhint:gap-[7px] fhint:bg-[#201e1d] fhint:px-3.5 fhint:py-2 fhint:text-[13px] fhint:font-bold fhint:text-white fhint:no-underline",
                    focus,
                  )}
                >
                  {__("Open Business Profile", "found-hint-premium")}
                  <ExternalLinkIcon
                    aria-hidden="true"
                    className="fhint:size-3.5"
                  />
                  <span className="fhint:sr-only">
                    {__("(opens in a new tab)", "found-hint-premium")}
                  </span>
                </a>
                <button
                  type="button"
                  disabled={refreshState.isLoading}
                  onClick={refreshAll}
                  className={PILL_BUTTON}
                >
                  {refreshState.isLoading
                    ? __("Refreshing…", "found-hint-premium")
                    : __("Refresh from Google", "found-hint-premium")}
                </button>
              </span>
            </div>
          ) : null}
        </section>
      ) : (
        <section
          role="table"
          aria-label={__("Locations", "found-hint-premium")}
          className="fhint:min-w-0 fhint:overflow-x-auto fhint:border fhint:border-[#e6e3e3] fhint:bg-white"
        >
          <div
            role="row"
            className={cn(
              COLUMNS,
              "fhint:border-b-2 fhint:border-b-[#201e1d] fhint:px-5 fhint:py-2.5 fhint:text-[11.5px] fhint:font-bold fhint:tracking-[0.06em] fhint:text-[#625e5e] fhint:uppercase",
            )}
          >
            <span role="columnheader">
              {__("Location", "found-hint-premium")}
            </span>
            <span role="columnheader">{__("Role", "found-hint-premium")}</span>
            <span role="columnheader">
              {__("Assigned page", "found-hint-premium")}
            </span>
            <span role="columnheader">
              {__("Output", "found-hint-premium")}
            </span>
            <span role="columnheader">
              {__("Warnings", "found-hint-premium")}
            </span>
            <span role="columnheader">
              {__("Actions", "found-hint-premium")}
            </span>
          </div>

          {rows.map((row) => {
            const isMain = row.role === "main";
            const isBranch = row.role === "branch";
            const isSeparate = row.role === "separate";
            const [roleText, roleTone] = ROLES[row.role] ?? ROLES.branch;
            const [statusText, statusTone] =
              STATUSES[row.status] ?? STATUSES.live;
            const paused = row.status === "paused";
            const blocked = row.issues.some((issue) => issue.level === "block");

            return (
              <div
                key={`${row.role}-${row.id}`}
                role="row"
                className={cn(
                  COLUMNS,
                  "fhint:items-center fhint:px-5 fhint:py-[13px]",
                  isMain
                    ? "fhint:border-b-2 fhint:border-b-[#201e1d] fhint:bg-[#faf9f9]"
                    : "fhint:border-b fhint:border-b-[#f0eeee]",
                  !isMain &&
                    (blocked ? "fhint:bg-[#FFFBFA]" : "fhint:bg-white"),
                )}
              >
                <span
                  role="cell"
                  className="fhint:grid fhint:min-w-0 fhint:gap-0.5"
                >
                  <strong className="fhint:text-[14px]">{row.name}</strong>
                  <span className="fhint:truncate fhint:text-[12.5px] fhint:text-[#625e5e]">
                    {row.address}
                  </span>
                  {isMain ? (
                    <span className="fhint:inline-flex fhint:items-center fhint:gap-[5px] fhint:text-[12px] fhint:font-bold fhint:text-[#D8521F]">
                      <MapPinIcon aria-hidden="true" className="fhint:size-3" />
                      {__(
                        "Main business — edit in tab 02",
                        "found-hint-premium",
                      )}
                    </span>
                  ) : null}
                </span>
                <span role="cell">
                  <Badge tone={roleTone}>{roleText()}</Badge>
                </span>
                <span role="cell" className="fhint:min-w-0">
                  {isSeparate ? (
                    <span className="fhint:grid fhint:gap-0.5">
                      <span className="fhint:truncate fhint:text-[12.5px] fhint:font-bold">
                        {row.domain}
                      </span>
                      <span className="fhint:text-[12px] fhint:text-[#625e5e]">
                        {__("Its own website", "found-hint-premium")}
                      </span>
                    </span>
                  ) : row.page ? (
                    <code className="fhint:inline-block fhint:max-w-full fhint:truncate fhint:bg-[#f3f2f2] fhint:px-[7px] fhint:py-0.5 fhint:align-middle fhint:font-mono fhint:text-[12px] fhint:text-[#201e1d]">
                      {row.page.path}
                    </code>
                  ) : isMain ? (
                    <code className="fhint:bg-[#f3f2f2] fhint:px-[7px] fhint:py-0.5 fhint:font-mono fhint:text-[12px] fhint:text-[#201e1d]">
                      {__("/ · home page", "found-hint-premium")}
                    </code>
                  ) : (
                    <span className="fhint:rounded-full fhint:bg-[#FBE9E6] fhint:px-2 fhint:py-0.5 fhint:text-[11.5px] fhint:font-bold fhint:text-[#C02718]">
                      {__("No page", "found-hint-premium")}
                    </span>
                  )}
                </span>
                <span role="cell">
                  <Badge tone={statusTone} dot>
                    {statusText()}
                  </Badge>
                </span>
                <span role="cell" className="fhint:min-w-0">
                  {row.issues.length ? (
                    <span className="fhint:grid fhint:justify-items-start fhint:gap-[3px]">
                      <Badge tone={issuesTone(row.issues)}>
                        {sprintf(
                          /* translators: %d: issues. */
                          _n(
                            "%d issue",
                            "%d issues",
                            row.issues.length,
                            "found-hint-premium",
                          ),
                          row.issues.length,
                        )}
                      </Badge>
                      <span className="fhint:text-[12px] fhint:leading-snug fhint:text-[#625e5e]">
                        {row.issues
                          .map((issue) => issueText(issue).short)
                          .join(" · ")}
                      </span>
                    </span>
                  ) : (
                    <span className="fhint:text-[12.5px] fhint:text-[#9b9797]">
                      {__("None", "found-hint-premium")}
                    </span>
                  )}
                </span>
                <span
                  role="cell"
                  className="fhint:flex fhint:items-center fhint:gap-2"
                >
                  {isBranch ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onEdit(row.id)}
                        className={TEXT_LINK}
                      >
                        {__("Edit", "found-hint-premium")}
                      </button>
                      <button
                        type="button"
                        onClick={() => onEdit(row.id, "page")}
                        className={BOX_BUTTON}
                      >
                        {row.page
                          ? __("Change page", "found-hint-premium")
                          : __("Assign page", "found-hint-premium")}
                      </button>
                    </>
                  ) : null}
                  {isMain ? (
                    <button
                      type="button"
                      onClick={onOpenMain}
                      className={BOX_BUTTON}
                    >
                      {__("Open tab 02", "found-hint-premium")}
                    </button>
                  ) : null}
                  {isSeparate ? (
                    <button
                      type="button"
                      onClick={() => setSeparateId(row.id)}
                      className={TEXT_LINK}
                    >
                      {__("Open", "found-hint-premium")}
                    </button>
                  ) : null}
                  {isMain ? null : (
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        aria-label={sprintf(
                          /* translators: %s: a location. */
                          __("More actions for %s", "found-hint-premium"),
                          row.name,
                        )}
                        className={cn(
                          "fhint:grid fhint:size-[30px] fhint:cursor-pointer fhint:place-items-center fhint:border fhint:border-[#d7d3d3] fhint:bg-white fhint:p-0 fhint:text-[#201e1d] fhint:hover:bg-[#f8f4f4]",
                          focus,
                        )}
                      >
                        <EllipsisIcon
                          aria-hidden="true"
                          className="fhint:size-4"
                        />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {isBranch ? (
                          <DropdownMenuItem
                            onClick={() =>
                              run(
                                saveBranch({
                                  id: row.id,
                                  status: paused ? "active" : "inactive",
                                }).unwrap(),
                                paused
                                  ? sprintf(
                                      /* translators: %s: a location. */
                                      __(
                                        "%s is publishing again.",
                                        "found-hint-premium",
                                      ),
                                      row.name,
                                    )
                                  : sprintf(
                                      /* translators: %s: a location. */
                                      __(
                                        "%s is paused. Its schema is off your site until you resume it.",
                                        "found-hint-premium",
                                      ),
                                      row.name,
                                    ),
                              )
                            }
                          >
                            {paused
                              ? __("Resume output", "found-hint-premium")
                              : __("Pause output", "found-hint-premium")}
                          </DropdownMenuItem>
                        ) : null}
                        <DropdownMenuItem
                          onClick={() =>
                            run(
                              refresh({ locationId: row.id }).unwrap(),
                              sprintf(
                                /* translators: %s: a location. */
                                __(
                                  "Re-synced %s from Google.",
                                  "found-hint-premium",
                                ),
                                row.name,
                              ),
                            )
                          }
                        >
                          {__("Re-sync from Google", "found-hint-premium")}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          variant="destructive"
                          onClick={() =>
                            run(
                              setRole({ id: row.id, role: "removed" }).unwrap(),
                              sprintf(
                                /* translators: %s: a location. */
                                __(
                                  "%s removed from schema. Its Google profile isn't changed.",
                                  "found-hint-premium",
                                ),
                                row.name,
                              ),
                            )
                          }
                        >
                          {__("Remove from schema", "found-hint-premium")}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </span>
              </div>
            );
          })}

          <div className="fhint:flex fhint:min-w-[920px] fhint:flex-wrap fhint:gap-5 fhint:bg-[#faf9f9] fhint:px-5 fhint:py-2.5 fhint:text-[12px] fhint:text-[#625e5e]">
            {[
              [
                "bad",
                __(
                  "Blocking: nothing publishes until fixed",
                  "found-hint-premium",
                ),
              ],
              [
                "warn",
                __("Warning: publishes, but check it", "found-hint-premium"),
              ],
              [
                "ok",
                __("Recommended: optional improvements", "found-hint-premium"),
              ],
            ].map(([tone, text]) => (
              <span
                key={tone}
                className="fhint:inline-flex fhint:items-center fhint:gap-1.5"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "fhint:size-[7px] fhint:rounded-full",
                    DOTS[tone],
                  )}
                />
                {text}
              </span>
            ))}
          </div>
        </section>
      )}

      {setupOpen ? (
        <LocationSetup
          setup={roster.setup}
          onClose={() => setSetupOpen(false)}
        />
      ) : null}
    </div>
  );
}

export default LocationList;
