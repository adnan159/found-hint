import { useState } from "react";
import { _n, sprintf } from "@wordpress/i18n";
import { toast } from "sonner";
import {
  useImportFromGoogleMutation,
  usePreviewGoogleImportMutation,
} from "@/store/api/googleApi";

/**
 * Reading a Google profile, choosing what to take from it, and importing
 * that. Nothing is written before the last step.
 *
 * @param {Object[]} profiles The Google profiles last read.
 */
export default function useGoogleImport(profiles) {
  const [preview, previewState] = usePreviewGoogleImportMutation();
  const [runImport, importState] = useImportFromGoogleMutation();
  const [chosen, setChosen] = useState({});
  const [profile, setProfile] = useState("");
  // Which profile the values on screen came from. Choosing another hides
  // them: importing takes the chosen profile's values, not the ones shown.
  const [readFrom, setReadFrom] = useState(null);

  // Always asked once there is more than one profile, mapped or not: each
  // profile is its own location, so "import" has to say which one. Only a
  // single-profile site needs no question.
  const needsChoice = profiles.length > 1;
  const target = profile ? { location_name: profile } : {};
  const data = readFrom === profile ? previewState.data : null;
  const fields = data?.fields ?? [];
  const selected = fields.filter(
    (field) => field.available && chosen[field.key],
  );

  const onRead = async () => {
    try {
      const result = await preview(target).unwrap();

      // Start from what the server suggests, which the operator can change
      // before anything is written.
      setChosen(
        Object.fromEntries(
          (result?.fields ?? []).map((field) => [field.key, field.suggested]),
        ),
      );
      setReadFrom(profile);
    } catch {
      // Shown on the card.
    }
  };

  const onImport = async () => {
    try {
      const result = await runImport({
        fields: selected.map((field) => field.key),
        ...target,
      }).unwrap();
      const count = result?.applied?.length ?? 0;

      toast.success(
        sprintf(
          /* translators: %d: how many fields were brought across. */
          _n(
            "Imported %d field from Google.",
            "Imported %d fields from Google.",
            count,
            "foundhint-local-seo",
          ),
          count,
        ),
      );

      await onRead();
    } catch {
      // Shown on the card.
    }
  };

  return {
    needsChoice,
    profile,
    setProfile,
    data,
    fields,
    chosen,
    choose: (key, on) => setChosen((current) => ({ ...current, [key]: on })),
    selected,
    onRead,
    reading: previewState.isLoading,
    readError: previewState.error,
    onImport,
    importing: importState.isLoading,
    importError: importState.error,
  };
}
