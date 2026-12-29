import { __, sprintf } from "@wordpress/i18n";
import { EllipsisIcon } from "lucide-react";
import { cn } from "cn";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { focus } from "@/pages/profile/styles";
import { useRefreshFromGoogleMutation } from "@/store/api/profileApi";
import {
  useSaveLocationSchemaMutation,
  useSetLocationRoleMutation,
} from "@/store/api/schemaManagerApi";
import { runWithToast } from "../../lib/runWithToast";

/** A location's other actions: pause or resume, re-sync, remove. */
export function LocationRowMenu({ row }) {
  const [setRole] = useSetLocationRoleMutation();
  const [saveBranch] = useSaveLocationSchemaMutation();
  const [refresh] = useRefreshFromGoogleMutation();
  const paused = row.status === "paused";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={sprintf(
          /* translators: %s: a location. */
          __("More actions for %s", "foundhint-local-seo"),
          row.name,
        )}
        className={cn(
          "fhint:grid fhint:size-8.5 fhint:flex-none fhint:cursor-pointer fhint:place-items-center fhint:border fhint:border-input fhint:bg-card fhint:p-0 fhint:text-foreground fhint:hover:bg-muted",
          focus,
        )}
      >
        <EllipsisIcon aria-hidden="true" className="fhint:size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="fhint:w-52">
        {row.role === "branch" ? (
          <DropdownMenuItem
            onClick={() =>
              runWithToast(
                saveBranch({
                  id: row.id,
                  status: paused ? "active" : "inactive",
                }).unwrap(),
                paused
                  ? sprintf(
                      /* translators: %s: a location. */
                      __("%s is publishing again.", "foundhint-local-seo"),
                      row.name,
                    )
                  : sprintf(
                      /* translators: %s: a location. */
                      __(
                        "%s is paused. Its schema is off your site until you resume it.",
                        "foundhint-local-seo",
                      ),
                      row.name,
                    ),
              )
            }
          >
            {paused
              ? __("Resume output", "foundhint-local-seo")
              : __("Pause output", "foundhint-local-seo")}
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuItem
          onClick={() =>
            runWithToast(
              refresh({ locationId: row.id }).unwrap(),
              sprintf(
                /* translators: %s: a location. */
                __("Re-synced %s from Google.", "foundhint-local-seo"),
                row.name,
              ),
            )
          }
        >
          {__("Re-sync from Google", "foundhint-local-seo")}
        </DropdownMenuItem>
        <DropdownMenuItem
          variant="destructive"
          onClick={() =>
            runWithToast(
              setRole({ id: row.id, role: "removed" }).unwrap(),
              sprintf(
                /* translators: %s: a location. */
                __(
                  "%s removed from schema. Its Google profile isn't changed.",
                  "foundhint-local-seo",
                ),
                row.name,
              ),
            )
          }
        >
          {__("Remove from schema", "foundhint-local-seo")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default LocationRowMenu;
