import { __ } from "@wordpress/i18n";
import { MapPinIcon } from "lucide-react";
import { toast } from "sonner";
import Panel from "@/components/Panel";
import RequestError from "@/components/RequestError";
import {
  useMapGoogleLocationMutation,
  useUnmapGoogleLocationMutation,
} from "@/store/api/googleApi";
import CardNote from "./CardNote";
import MappingRow from "./MappingRow";

/**
 * Which Google profile is which of our locations.
 *
 * **Nothing maps itself.** Two branches on the same street can have nearly
 * identical names and addresses, and a wrong mapping would later push one
 * branch's details onto another. Close matches are marked in the list, and
 * the operator chooses.
 */
export function LocationMapping({ overview, isConnected }) {
  const [map, mapState] = useMapGoogleLocationMutation();
  const [unmap, unmapState] = useUnmapGoogleLocationMutation();
  const locations = overview.locations ?? [];
  const profiles = overview.google_locations ?? [];
  const error = mapState.error ?? unmapState.error;

  const run = async (request, done) => {
    // An earlier failure of either kind is over once something is tried.
    mapState.reset();
    unmapState.reset();

    try {
      await request().unwrap();
      toast.success(done);
    } catch {
      // Shown inline.
    }
  };

  return (
    <Panel
      id="google-mapping"
      icon={MapPinIcon}
      title={__("Location mapping", "foundhint-local-seo")}
      description={__(
        "Say which Google profile is which of your locations. Nothing is linked for you.",
        "foundhint-local-seo",
      )}
      bodyClassName="fhint:block fhint:p-0"
    >
      {error ? (
        <div className="fhint:p-5">
          <RequestError error={error} />
        </div>
      ) : null}

      {!locations.length ? (
        <CardNote>
          {__(
            "Add a location first, then come back to link it to its Google profile.",
            "foundhint-local-seo",
          )}
        </CardNote>
      ) : !profiles.length ? (
        <CardNote>
          {isConnected
            ? __(
                "Read from Google above, then link each location to its profile.",
                "foundhint-local-seo",
              )
            : __("Connect a Google account first.", "foundhint-local-seo")}
        </CardNote>
      ) : (
        <ul className="fhint:m-0 fhint:list-none fhint:p-0">
          {locations.map((location) => (
            <MappingRow
              key={location.id}
              location={location}
              profiles={profiles}
              isBusy={mapState.isLoading || unmapState.isLoading}
              onMap={(locationName, id) =>
                run(
                  () =>
                    map({
                      location_name: locationName,
                      fhint_location_id: id,
                    }),
                  __("Linked.", "foundhint-local-seo"),
                )
              }
              onUnmap={(locationName) =>
                run(
                  () => unmap({ location_name: locationName }),
                  __("Unlinked.", "foundhint-local-seo"),
                )
              }
            />
          ))}
        </ul>
      )}
    </Panel>
  );
}

export default LocationMapping;
