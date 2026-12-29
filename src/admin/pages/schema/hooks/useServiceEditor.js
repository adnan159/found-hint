import { useEffect, useId, useRef, useState } from "react";
import { __ } from "@wordpress/i18n";
import { toast } from "sonner";
import { errorMessage, fieldErrors } from "@/lib/errors";
import {
  useCreateServiceSchemaMutation,
  useDeleteServiceSchemaMutation,
  useSaveServiceSchemaMutation,
} from "@/store/api/schemaManagerApi";
import { input, select } from "../components/styles";
import useSchemaPreview from "./useSchemaPreview";

/**
 * One service's draft: its edits, saving, removing and the preview built
 * from them. Takes the props of `ServiceEditor`.
 */
export default function useServiceEditor({
  list,
  state,
  isNew,
  locked,
  onDirtyChange,
  saveRef,
  onSaved,
  onRemoved,
  reveal = false,
}) {
  const [draft, setDraft] = useState({});
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [save, saveState] = useSaveServiceSchemaMutation();
  const [create, createState] = useCreateServiceSchemaMutation();
  const [remove, removeState] = useDeleteServiceSchemaMutation();
  const top = useRef(null);
  const nameRef = useRef(null);
  const ids = useId();
  const writeState = isNew ? createState : saveState;
  const errors = fieldErrors(writeState.error);
  const dirty = !locked && Object.keys(draft).length > 0;
  const values = { ...state.values, ...draft };
  const options = state.options ?? {};

  useEffect(() => {
    onDirtyChange?.(dirty);
  }, [dirty, onDirtyChange]);

  useEffect(() => () => onDirtyChange?.(false), [onDirtyChange]);

  // Opened from the list: bring the editor into view, and a new service
  // straight to its name.
  useEffect(() => {
    if (!reveal) {
      return;
    }

    top.current?.scrollIntoView?.({ behavior: "smooth", block: "start" });

    if (isNew) {
      nameRef.current?.focus({ preventScroll: true });
    }
  }, [reveal, isNew]);

  const preview = useSchemaPreview({
    entity: "service",
    id: isNew ? 0 : state.id,
    list,
    draft,
    dirty,
    state,
    skip: locked,
  });
  const built = preview.result;

  const set = (changes) => {
    writeState.reset?.();
    setDraft((current) => ({ ...current, ...changes }));
  };

  const stateOf = (key) =>
    locked ? "locked" : errors[key] ? "missing" : "open";

  const form = {
    values,
    set,
    locked,
    errors,
    field: (key) => `${ids}-${key}`,
    control: (key) => input(stateOf(key)),
    picker: (key) => select(stateOf(key)),
  };

  const onSave = async () => {
    try {
      const result = isNew
        ? await create({ list, ...draft, name: values.name }).unwrap()
        : await save({ id: state.id, ...draft }).unwrap();

      setDraft({});
      toast.success(
        isNew
          ? __("Service added.", "foundhint-local-seo")
          : __("Service schema saved.", "foundhint-local-seo"),
      );
      onSaved?.(result?.id);
    } catch {
      toast.error(__("Some fields need attention.", "foundhint-local-seo"));
    }
  };

  if (saveRef) {
    saveRef.current = { save: onSave, discard: () => setDraft({}) };
  }

  const onRemove = async () => {
    try {
      await remove(state.id).unwrap();
      setConfirmRemove(false);
      setDraft({});
      toast.success(__("Service removed.", "foundhint-local-seo"));
      onRemoved?.();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  // The latest build's word on the page and warnings, else the saved one.
  const warnings = built?.warnings ?? state.warnings ?? [];
  const resolved = built?.page?.url ?? state.page?.url ?? "";
  const pageTitle = built?.page?.title ?? state.page?.title ?? "";
  const document = locked ? state.node : preview.document;

  return {
    top,
    nameRef,
    form,
    options,
    dirty,
    warnings,
    resolved,
    pageTitle,
    document,
    previewLoading: preview.loading,
    saving: writeState.isLoading,
    // A refusal that belongs to no one field.
    failure:
      writeState.error && !Object.keys(errors).length
        ? errorMessage(writeState.error)
        : "",
    onSave,
    confirmRemove,
    setConfirmRemove,
    removing: removeState.isLoading,
    onRemove,
  };
}
