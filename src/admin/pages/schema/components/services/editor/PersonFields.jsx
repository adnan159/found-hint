import { __ } from "@wordpress/i18n";
import EditorField from "./EditorField";

/** The person or partner company who does the work, if the owner names one. */
export function PersonFields({ form }) {
  const { values, set, locked, errors, field, control, picker } = form;
  const setPerson = (changes) =>
    set({ person: { ...values.person, ...changes } });

  return (
    <div className="fhint:grid fhint:grid-cols-1 fhint:sm:grid-cols-2 fhint:gap-x-4 fhint:gap-y-5">
      <EditorField
        id={field("person")}
        label={__("Specific provider", "foundhint-local-seo")}
        badges={[["optional", __("Optional", "foundhint-local-seo")]]}
        hint={__(
          "A dentist, technician or partner company who does the work. They are added as their own entry linked to your business, which stays the provider.",
          "foundhint-local-seo",
        )}
        error={errors.person}
      >
        <input
          id={field("person")}
          type="text"
          value={values.person.name}
          disabled={locked}
          onChange={(event) => setPerson({ name: event.target.value })}
          placeholder={__("e.g. Dr. Farhana Rahman", "foundhint-local-seo")}
          className={control("person")}
        />
      </EditorField>
      <EditorField
        id={field("person-type")}
        label={__("Provider is a", "foundhint-local-seo")}
      >
        <select
          id={field("person-type")}
          value={values.person.type}
          disabled={locked}
          onChange={(event) => setPerson({ type: event.target.value })}
          className={picker("person")}
        >
          <option value="Person">
            {__("Person (dentist, technician)", "foundhint-local-seo")}
          </option>
          <option value="Organization">
            {__("Partner company", "foundhint-local-seo")}
          </option>
        </select>
      </EditorField>
    </div>
  );
}

export default PersonFields;
