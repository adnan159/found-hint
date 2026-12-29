import { useId } from "react";
import { __ } from "@wordpress/i18n";
import { DownloadIcon } from "lucide-react";
import { cn } from "cn";
import { selectLook } from "@/lib/fieldStyles";
import { dialogButton, primaryAction } from "@/lib/panelStyles";
import { help, input, label } from "@/pages/profile/styles";
import { profileName } from "../lib/profiles";

/**
 * Which profile to read, when there is a choice, and the button that reads
 * it. Reading writes nothing.
 *
 * @param {Object}   props
 * @param {Object}   props.view     From `useGoogleImport`.
 * @param {Object[]} props.profiles
 */
export function ImportPicker({ view, profiles }) {
  const id = useId();
  const { needsChoice, profile, data, reading } = view;

  return (
    <div className="fhint:grid fhint:gap-1.5 fhint:p-5">
      {needsChoice ? (
        <label htmlFor={id} className={label}>
          {__("Which profile are you importing?", "foundhint-local-seo")}
        </label>
      ) : null}

      {/* One row, one height: the dropdown and the button that reads it. */}
      <div className="fhint:flex fhint:flex-col fhint:gap-2 fhint:sm:flex-row fhint:sm:items-stretch">
        {needsChoice ? (
          <select
            id={id}
            value={profile}
            onChange={(event) => view.setProfile(event.target.value)}
            aria-describedby={data ? undefined : `${id}-note`}
            className={cn(input, selectLook, "fhint:sm:max-w-105!")}
          >
            <option value="">
              {__("Choose a Google profile", "foundhint-local-seo")}
            </option>
            {profiles.map((item) => (
              <option key={item.location_name} value={item.location_name}>
                {profileName(item)}
              </option>
            ))}
          </select>
        ) : null}
        <button
          type="button"
          onClick={view.onRead}
          disabled={reading || (needsChoice && !profile)}
          className={cn(
            data ? dialogButton : primaryAction,
            "fhint:min-h-10.75 fhint:flex-none fhint:justify-center",
          )}
        >
          <DownloadIcon aria-hidden="true" className="fhint:size-3.5" />
          {reading
            ? __("Reading…", "foundhint-local-seo")
            : data
              ? __("Read Google Again", "foundhint-local-seo")
              : __("Read My Google Profile", "foundhint-local-seo")}
        </button>
      </div>

      {data ? null : (
        <span id={`${id}-note`} className={help}>
          {__(
            "This only reads the profile. Nothing is saved until you choose what to import.",
            "foundhint-local-seo",
          )}
        </span>
      )}
    </div>
  );
}

export default ImportPicker;
