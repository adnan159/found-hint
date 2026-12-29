import { useId } from "react";
import { __ } from "@wordpress/i18n";
import { cn } from "cn";
import { help } from "@/pages/profile/styles";

/** A listing's name and address. */
function Listing({ listing }) {
  return (
    <span className="fhint:grid fhint:gap-0.5">
      <strong className="fhint:text-sm">{listing.title}</strong>
      {listing.address ? <span className={help}>{listing.address}</span> : null}
    </span>
  );
}

/** Which listing to import: a choice, or the only one there is. */
export function ListingPicker({ listings, selected, onChoose }) {
  const name = useId();

  if (listings.length === 1) {
    return (
      <div className="fhint:border fhint:border-border fhint:px-4 fhint:py-3">
        <Listing listing={listings[0]} />
      </div>
    );
  }

  return (
    <fieldset className="fhint:m-0 fhint:grid fhint:gap-2 fhint:border-0 fhint:p-0">
      <legend className="fhint:mb-2 fhint:p-0 fhint:text-sm fhint:font-bold">
        {__(
          "Which Business Profile is this website for?",
          "foundhint-local-seo",
        )}
      </legend>
      {listings.map((listing) => {
        const on = selected === listing.location_name;

        return (
          <label
            key={listing.location_name}
            className={cn(
              "fhint:flex fhint:cursor-pointer fhint:items-start fhint:gap-3 fhint:border fhint:px-4 fhint:py-3",
              on
                ? "fhint:border-primary fhint:bg-notice"
                : "fhint:border-border",
            )}
          >
            <input
              type="radio"
              name={name}
              value={listing.location_name}
              checked={on}
              onChange={() => onChoose(listing.location_name)}
              className="fhint:mt-0.5! fhint:mr-0! fhint:accent-primary"
            />
            <Listing listing={listing} />
          </label>
        );
      })}
    </fieldset>
  );
}

export default ListingPicker;
