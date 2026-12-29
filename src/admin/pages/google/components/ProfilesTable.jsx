import { __ } from "@wordpress/i18n";
import StatusDot from "@/components/StatusDot";
import { TableCell, TableRow } from "@/components/ui/table";
import { help } from "@/pages/profile/styles";
import { profileName, verification } from "../lib/profiles";
import DataTable, { CELL } from "./DataTable";

const none = <span className="fhint:text-muted-strong">—</span>;

/**
 * The places the Google account manages, and which of ours each one is.
 *
 * @param {Object}   props
 * @param {Object[]} props.profiles  Google's.
 * @param {Object[]} props.locations This site's.
 */
export function ProfilesTable({ profiles, locations }) {
  return (
    <DataTable
      label={__("Business profiles", "foundhint-local-seo")}
      columns={[
        __("Profile", "foundhint-local-seo"),
        __("Phone", "foundhint-local-seo"),
        __("State", "foundhint-local-seo"),
        __("Linked to", "foundhint-local-seo"),
      ]}
    >
      {profiles.map((profile) => {
        const state = verification(profile.verification_state);
        const linked = locations.find(
          (ours) => ours.mapped_to === profile.location_name,
        );

        return (
          <TableRow
            key={profile.location_name}
            className="fhint:border-b-border"
          >
            <TableCell className={`${CELL} fhint:w-[45%]`}>
              <strong className="fhint:block">{profileName(profile)}</strong>
              <span className={help}>
                {[profile.address, profile.store_code]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </TableCell>
            <TableCell className={CELL}>{profile.phone || none}</TableCell>
            <TableCell className={CELL}>
              {profile.verification_state ? (
                <StatusDot tone={state.tone}>{state.label}</StatusDot>
              ) : (
                none
              )}
            </TableCell>
            <TableCell className={CELL}>
              {linked ? (
                linked.name || __("Untitled location", "foundhint-local-seo")
              ) : (
                <span className="fhint:text-muted-strong">
                  {__("Not linked", "foundhint-local-seo")}
                </span>
              )}
            </TableCell>
          </TableRow>
        );
      })}
    </DataTable>
  );
}

export default ProfilesTable;
