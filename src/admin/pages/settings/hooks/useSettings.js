import { useState } from "react";
import { __, _n, sprintf } from "@wordpress/i18n";
import { toast } from "sonner";
import { fieldErrors } from "@/lib/errors";
import {
  useGetSettingsQuery,
  usePurgeLogsMutation,
  useUpdateSettingsMutation,
} from "@/store/api/settingsApi";

const DAYS = { min: 1, max: 365 };

/** The settings as saved, the unsaved changes over them, and saving both. */
export default function useSettings() {
  const { data, error, refetch } = useGetSettingsQuery();
  const [update, updateState] = useUpdateSettingsMutation();
  const [purge, purgeState] = usePurgeLogsMutation();
  const [draft, setDraft] = useState({});
  const [tried, setTried] = useState(false);

  const saved = data?.settings ?? {};
  const days = data?.limits?.log_retention_days ?? DAYS;
  const form = { ...saved, ...draft };
  // Compared with what is saved, so a switch put back is not a change. The
  // number is text while it is being typed.
  const dirty = Object.keys(draft).some(
    (key) => String(draft[key]) !== String(saved[key]),
  );

  const count = Number(form.log_retention_days);
  const daysValid =
    Number.isInteger(count) && count >= days.min && count <= days.max;
  const daysError =
    tried && !daysValid
      ? sprintf(
          /* translators: 1: fewest days, 2: most days. */
          __("Enter a whole number from %1$d to %2$d.", "foundhint-local-seo"),
          days.min,
          days.max,
        )
      : fieldErrors(updateState.error).log_retention_days;

  const onSave = async (event) => {
    event.preventDefault();
    setTried(true);

    if (!daysValid) {
      document.getElementById("fhint-retention")?.focus();
      return;
    }

    try {
      await update({
        delete_data_on_uninstall: Boolean(form.delete_data_on_uninstall),
        log_retention_days: count,
      }).unwrap();
      setTried(false);
      toast.success(__("Settings saved.", "foundhint-local-seo"));
    } catch {
      // Shown on the page.
    }
  };

  const onPurge = async (mode) => {
    try {
      const removed = (await purge(mode).unwrap()).removed ?? 0;

      toast.success(
        removed
          ? sprintf(
              /* translators: %d: number of log entries removed. */
              _n(
                "Removed %d log entry.",
                "Removed %d log entries.",
                removed,
                "foundhint-local-seo",
              ),
              removed,
            )
          : __("There was nothing to remove.", "foundhint-local-seo"),
      );
    } catch {
      toast.error(__("Could not clear the log.", "foundhint-local-seo"));
    }
  };

  return {
    ready: Boolean(data),
    error,
    refetch,
    saved,
    form,
    days,
    system: data?.system ?? {},
    set: (key, value) => {
      updateState.reset();
      setDraft((current) => ({ ...current, [key]: value }));
    },
    dirty,
    daysError,
    saveError: updateState.error,
    saving: updateState.isLoading,
    onSave,
    purging: purgeState.isLoading,
    onPurge,
  };
}
