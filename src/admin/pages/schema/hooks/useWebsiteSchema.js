import { useEffect, useState } from "react";
import { __, sprintf } from "@wordpress/i18n";
import { toast } from "sonner";
import { errorMessage, fieldErrors } from "@/lib/errors";
import {
  useGetSchemaPagesQuery,
  useGetWebsiteSchemaQuery,
  useSaveWebsiteSchemaMutation,
} from "@/store/api/schemaManagerApi";

/**
 * 05 Website structure's rows: their saved state, the unsaved page choices,
 * and saving both.
 *
 * @param {Object}   options
 * @param {Function} options.onDirtyChange Report unsaved changes.
 * @param {Object}   options.saveRef       Save / discard for the guard.
 */
export default function useWebsiteSchema({ onDirtyChange, saveRef }) {
  const { data: state, isLoading } = useGetWebsiteSchemaQuery();
  const [save, saveState] = useSaveWebsiteSchemaMutation();
  const [draft, setDraft] = useState({});
  const errors = fieldErrors(saveState.error);
  const dirty = Object.keys(draft).length > 0;

  useEffect(() => {
    onDirtyChange?.(dirty);
  }, [dirty, onDirtyChange]);

  const row = (key) => ({ ...(state?.[key] ?? {}), ...(draft[key] ?? {}) });
  // The pages in use are asked for by id, so a chosen one is always listed.
  const { data: pageData } = useGetSchemaPagesQuery({
    search: "",
    include: ["about", "contact"]
      .map((key) => row(key).post_id || row(key).suggested)
      .filter(Boolean),
  });
  const set = (key, changes) => {
    saveState.reset();
    setDraft((current) => ({
      ...current,
      [key]: { ...(current[key] ?? {}), ...changes },
    }));
  };

  const onSave = async () => {
    try {
      await save(draft).unwrap();
      setDraft({});
      toast.success(__("Website structure saved.", "foundhint-local-seo"));
    } catch (error) {
      toast.error(
        Object.keys(fieldErrors(error)).length
          ? __("Some rows need attention.", "foundhint-local-seo")
          : errorMessage(error),
      );
    }
  };

  // Saves one row at once and drops its draft; the other rows' unsaved
  // choices stay. Resolves to whether it saved.
  const saveRow = async (key, changes, message) => {
    try {
      saveState.reset();
      await save({ [key]: { ...(draft[key] ?? {}), ...changes } }).unwrap();
      setDraft((current) => {
        const rest = { ...current };

        delete rest[key];

        return rest;
      });
      toast.success(message);

      return true;
    } catch (error) {
      toast.error(errorMessage(error));

      return false;
    }
  };

  // A row's switch saves at once, like the tab switches. A page row turned
  // on with no page to use yet waits in the draft for its page and Save.
  const toggle = (item, value, next) => {
    const changes =
      item.page && next && !value.post_id && value.suggested
        ? { enabled: next, post_id: value.suggested }
        : { enabled: next };

    if (item.page && next && !(changes.post_id || value.post_id)) {
      set(item.key, changes);
      return;
    }

    saveRow(
      item.key,
      changes,
      next
        ? sprintf(
            /* translators: %s: e.g. "Your website". */
            __("%s is added to your site.", "foundhint-local-seo"),
            item.label,
          )
        : sprintf(
            /* translators: %s: e.g. "Your website". */
            __("%s is off your site.", "foundhint-local-seo"),
            item.label,
          ),
    );
  };

  // "Use This Page": the page FoundHint found becomes the row's page.
  const confirmPage = (item, value) =>
    saveRow(
      item.key,
      { enabled: true, post_id: value.suggested },
      sprintf(
        /* translators: %s: e.g. "About page". */
        __("%s confirmed.", "foundhint-local-seo"),
        item.label,
      ),
    );

  if (saveRef) {
    saveRef.current = { save: onSave, discard: () => setDraft({}) };
  }

  return {
    state,
    loading: isLoading,
    pages: pageData?.pages ?? [],
    row,
    set,
    toggle,
    confirmPage,
    errors,
    dirty,
    saving: saveState.isLoading,
    onSave,
  };
}
