import { useState } from "react";
import { __, sprintf } from "@wordpress/i18n";
import { useRefreshFromGoogleMutation } from "@/store/api/profileApi";
import { useSetLocationRoleMutation } from "@/store/api/schemaManagerApi";
import { runWithToast } from "../../lib/runWithToast";
import { panel } from "../styles";
import FoundNotice from "./FoundNotice";
import IssueLegend from "./IssueLegend";
import LocationListHeader, { LIST_TITLE_ID } from "./LocationListHeader";
import LocationSetup from "./LocationSetup";
import LocationTable from "./LocationTable";
import SeparatePanel from "./SeparatePanel";
import SingleLocation from "./SingleLocation";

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
  const [setRole] = useSetLocationRoleMutation();
  const [refresh, { isLoading: refreshing }] = useRefreshFromGoogleMutation();

  const rows = roster.rows ?? [];
  const single = roster.profiles <= 1;
  const separate = rows.find(
    (row) => row.id === separateId && row.role === "separate",
  );

  const onRefresh = () =>
    runWithToast(
      refresh({ locationId: 0 }).unwrap(),
      __("Refreshed from Google.", "foundhint-local-seo"),
    );

  // "Open" on a separate business: its own view, like a branch's editor —
  // details and actions on the left, its schema in the preview beside them.
  if (separate) {
    return (
      <SeparatePanel
        row={separate}
        onBack={() => setSeparateId(null)}
        onTreatAsBranch={() =>
          runWithToast(
            setRole({ id: separate.id, role: "branch" }).unwrap(),
            sprintf(
              /* translators: %s: a location. */
              __(
                "%s is a branch now. Give it a page to publish.",
                "foundhint-local-seo",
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
      {roster.found?.length ? <FoundNotice profiles={roster.found} /> : null}

      <section aria-labelledby={LIST_TITLE_ID} className={panel}>
        <LocationListHeader
          roster={roster}
          syncedAt={syncedAt}
          refreshing={refreshing}
          onRefresh={onRefresh}
          onSetup={single ? null : () => setSetupOpen(true)}
        />
        {single ? (
          <SingleLocation
            name={rows[0]?.name}
            refreshing={refreshing}
            onRefresh={onRefresh}
            onOpenMain={onOpenMain}
          />
        ) : (
          <>
            {" "}
            <LocationTable
              rows={rows}
              onEdit={onEdit}
              onOpenMain={onOpenMain}
              onOpenSeparate={setSeparateId}
            />
            <IssueLegend />
          </>
        )}
      </section>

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
