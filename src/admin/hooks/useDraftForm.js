import { useState } from "react";

/**
 * A form over saved values: only what was changed is held here, so a slow
 * read never overwrites something half-typed, and a value put back is not a
 * change.
 *
 * @param {Object} saved  The stored values, by field.
 * @param {Object} errors The server's message for each field.
 * @param {string} prefix Start of every field's id.
 */
export default function useDraftForm(saved, errors, prefix) {
  const [draft, setDraft] = useState({});
  const values = { ...saved, ...draft };

  return {
    values,
    dirty: Object.keys(draft).some((key) => draft[key] !== saved[key]),
    /** The props one field of the form takes. */
    field: (key) => ({
      id: `${prefix}-${key}`,
      value: values[key] ?? "",
      error: errors[key],
      onChange: (event) => {
        const { value } = event.target;

        setDraft((current) => ({ ...current, [key]: value }));
      },
    }),
    reset: () => setDraft({}),
  };
}
