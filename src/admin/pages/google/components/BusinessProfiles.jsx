import { __, sprintf } from "@wordpress/i18n";
import { cn } from "cn";
import { Building2Icon, RefreshCwIcon } from "lucide-react";
import { toast } from "sonner";
import Panel from "@/components/Panel";
import RequestError from "@/components/RequestError";
import { dialogButton } from "@/lib/panelStyles";
import { relativeTime } from "@/lib/relativeTime";
import { useSyncGoogleProfilesMutation } from "@/store/api/googleApi";
import { summarise } from "../lib/profiles";
import CardNote from "./CardNote";
import ProfilesTable from "./ProfilesTable";

/**
 * What Google says about the places this account manages.
 *
 * Read from the stored copy, never live: reading Google costs a request
 * against a quota the operator owns, so it happens when they ask for it and
 * not on every visit to the screen. When it was last read is shown for the
 * same reason — a cached list without a date is indistinguishable from a
 * current one.
 */
export function BusinessProfiles({ overview, isConnected }) {
  const [sync, { isLoading: isSyncing, error }] =
    useSyncGoogleProfilesMutation();
  const profiles = overview.google_locations ?? [];

  const onSync = async () => {
    try {
      const counts = (await sync().unwrap())?.counts;

      toast.success(
        counts
          ? summarise(counts)
          : __("Read your Google profiles.", "foundhint-local-seo"),
      );
    } catch {
      // Shown inline by RequestError — Google's refusals are specific
      // enough to be worth reading in full.
    }
  };

  return (
    <Panel
      id="google-profiles"
      icon={Building2Icon}
      title={__("Business profiles", "foundhint-local-seo")}
      description={
        overview.synced_at
          ? sprintf(
              /* translators: %s: e.g. "2 hours ago". */
              __("Last read from Google %s", "foundhint-local-seo"),
              relativeTime(overview.synced_at),
            )
          : __("The places this Google account manages.", "foundhint-local-seo")
      }
      actions={
        <button
          type="button"
          onClick={onSync}
          disabled={!isConnected || isSyncing}
          className={dialogButton}
        >
          <RefreshCwIcon
            aria-hidden="true"
            className={cn("fhint:size-3.5", isSyncing && "fhint:animate-spin")}
          />
          {isSyncing
            ? __("Reading…", "foundhint-local-seo")
            : __("Read from Google", "foundhint-local-seo")}
        </button>
      }
      bodyClassName="fhint:block fhint:p-0"
    >
      {error ? (
        <div className="fhint:p-5">
          <RequestError
            error={error}
            title={__("Google could not be read", "foundhint-local-seo")}
          />
        </div>
      ) : null}

      {profiles.length ? (
        <ProfilesTable
          profiles={profiles}
          locations={overview.locations ?? []}
        />
      ) : (
        <CardNote>
          {isConnected
            ? __(
                "Read from Google to list the places this account manages. Google has to have approved your Cloud project for the Business Profile APIs before anything comes back.",
                "foundhint-local-seo",
              )
            : __("Connect a Google account first.", "foundhint-local-seo")}
        </CardNote>
      )}
    </Panel>
  );
}

export default BusinessProfiles;
