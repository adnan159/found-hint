import { useState } from "react";
import { __, sprintf } from "@wordpress/i18n";
import { LinkIcon, UnlinkIcon } from "lucide-react";
import { cn } from "cn";
import { selectLook } from "@/lib/fieldStyles";
import { dialogButton, primaryAction } from "@/lib/panelStyles";
import { help, input } from "@/pages/profile/styles";
import { profileName } from "../lib/profiles";

/** A place: its name over its address. */
function Place({ name, address, linked = false }) {
  return (
    <div className="fhint:grid fhint:min-w-0 fhint:gap-0.5">
      <strong className="fhint:flex fhint:items-center fhint:gap-1.5 fhint:text-sm">
        {linked ? (
          <LinkIcon
            aria-hidden="true"
            className="fhint:size-3.5 fhint:flex-none fhint:text-success"
          />
        ) : null}
        {name}
      </strong>
      {address ? <span className={help}>{address}</span> : null}
    </div>
  );
}

/**
 * One of this site's locations, and the Google profile it is — or the
 * profiles it could be, close matches first and marked.
 */
export function MappingRow({ location, profiles, onMap, onUnmap, isBusy }) {
  const [choice, setChoice] = useState("");
  const linked = Boolean(location.mapped_to);
  const name = location.name || __("Untitled location", "foundhint-local-seo");
  const matches = new Set(
    (location.suggestions ?? []).map((item) => item.location_name),
  );
  const available = profiles
    .filter((profile) => [0, location.id].includes(profile.fhint_location_id))
    .sort(
      (a, b) => matches.has(b.location_name) - matches.has(a.location_name),
    );

  const onPress = () => {
    if (linked) {
      setChoice("");
      onUnmap(location.mapped_to);
    } else {
      onMap(choice, location.id);
    }
  };

  const Icon = linked ? UnlinkIcon : LinkIcon;

  return (
    <li className="fhint:m-0 fhint:grid fhint:items-center fhint:gap-x-6 fhint:gap-y-3 fhint:border-b fhint:border-b-border fhint:px-5.5 fhint:py-4 fhint:last:border-b-0 fhint:lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_110px]">
      <Place name={name} address={location.address} />

      {linked ? (
        <Place
          linked
          name={location.mapped_title || location.mapped_to}
          address={location.mapped_address}
        />
      ) : (
        <select
          value={choice}
          onChange={(event) => setChoice(event.target.value)}
          aria-label={sprintf(
            /* translators: %s: name of one of this site's locations. */
            __("Google profile for %s", "foundhint-local-seo"),
            name,
          )}
          className={cn(input, selectLook)}
        >
          <option value="">
            {__("Choose a Google profile", "foundhint-local-seo")}
          </option>
          {available.map((profile) => (
            <option key={profile.location_name} value={profile.location_name}>
              {matches.has(profile.location_name)
                ? sprintf(
                    /* translators: %s: name of a Google profile. */
                    __("%s — looks like a match", "foundhint-local-seo"),
                    profileName(profile),
                  )
                : profileName(profile)}
            </option>
          ))}
        </select>
      )}

      <button
        type="button"
        onClick={onPress}
        disabled={isBusy || (!linked && !choice)}
        className={cn(
          linked ? dialogButton : primaryAction,
          "fhint:justify-self-start fhint:lg:justify-self-end",
        )}
      >
        <Icon aria-hidden="true" className="fhint:size-3.5" />
        {linked
          ? __("Unlink", "foundhint-local-seo")
          : __("Link", "foundhint-local-seo")}
        <span className="fhint:sr-only">{` ${name}`}</span>
      </button>
    </li>
  );
}

export default MappingRow;
