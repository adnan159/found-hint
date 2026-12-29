import { __ } from "@wordpress/i18n";
import { cn } from "cn";
import { MapIcon } from "lucide-react";
import { useRef, useState } from "react";
import { AREA_TYPES, areaTypeLabel, withArea } from "../../../lib/service";
import RemovableChip from "../../shared/RemovableChip";
import { chip, dialogButton, input, muted, select } from "../../styles";
import { EditorSection } from "./EditorSection";
import { FieldError } from "./FieldError";

/**
 * 03 Service areas: the places served, added by hand or from the Google
 * listing's own service area.
 *
 * @param {Object}   props
 * @param {Object}   props.form        From the editor.
 * @param {string[]} props.suggestions Place names from Google.
 */
export function AreasSection({ form, suggestions = [] }) {
  const { values, set, locked, errors } = form;
  const box = useRef(null);
  const [name, setName] = useState("");
  const [type, setType] = useState("City");
  const areas = values.areas ?? [];

  const add = (place, kind, source) => {
    const next = withArea(areas, place, kind, source);

    if (next) {
      set({ areas: next });
    }
  };

  const addTyped = () => {
    add(name, type);
    setName("");
  };

  // Focus goes back to the box: the button pressed has just gone.
  const remove = (area) => {
    set({ areas: areas.filter((item) => item !== area) });
    box.current?.focus();
  };

  // Google's places not already on the list, under any type.
  const offered = suggestions.filter(
    (place) =>
      !areas.some((area) => area.name.toLowerCase() === place.toLowerCase()),
  );

  return (
    <EditorSection
      icon={MapIcon}
      title={__("Service areas", "foundhint-local-seo")}
      hint={__(
        "Only add places you genuinely serve. A service area is not your business address, which lives in Location schema.",
        "foundhint-local-seo",
      )}
    >
      <ul
        className="fhint:m-0 fhint:flex fhint:list-none fhint:flex-wrap fhint:gap-1.5 fhint:p-0"
        aria-label={__("Areas served", "foundhint-local-seo")}
      >
        {areas.map((area) => (
          <RemovableChip
            key={`${area.type}-${area.name}`}
            text={area.name}
            note={areaTypeLabel(area.type)}
            onRemove={locked ? null : () => remove(area)}
          />
        ))}
        {!areas.length ? (
          <li className={cn(muted, "fhint:m-0")}>
            {__("No areas yet.", "foundhint-local-seo")}
          </li>
        ) : null}
      </ul>

      {locked ? null : (
        <div className="fhint:flex fhint:flex-wrap fhint:gap-2">
          <input
            ref={box}
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addTyped();
              }
            }}
            placeholder={__(
              "City, region or named area",
              "foundhint-local-seo",
            )}
            aria-label={__("Area name", "foundhint-local-seo")}
            className={cn(
              input("open"),
              "fhint:w-auto fhint:max-w-65 fhint:min-w-45 fhint:flex-1",
            )}
          />
          <select
            value={type}
            onChange={(event) => setType(event.target.value)}
            aria-label={__("Area type", "foundhint-local-seo")}
            className={cn(select("open"), "fhint:w-auto")}
          >
            {AREA_TYPES.map(([key, text]) => (
              <option key={key} value={key}>
                {text()}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={!name.trim()}
            onClick={addTyped}
            className={dialogButton}
          >
            {__("Add", "foundhint-local-seo")}
          </button>
        </div>
      )}

      {!locked && offered.length ? (
        <div className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-1.5">
          <span className={muted}>
            {__("From your Google service area:", "foundhint-local-seo")}
          </span>
          {offered.map((place) => (
            <button
              key={place}
              type="button"
              onClick={() => add(place, "Place", "google")}
              className={chip(false)}
            >
              {`+ ${place}`}
            </button>
          ))}
        </div>
      ) : null}
      <FieldError messages={errors.areas} />
    </EditorSection>
  );
}

export default AreasSection;
