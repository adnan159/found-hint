import { useState } from "react";
import { __ } from "@wordpress/i18n";
import { toast } from "sonner";
import useDraftForm from "@/hooks/useDraftForm";
import { fieldErrors } from "@/lib/errors";
import {
  useGetBusinessQuery,
  useUpdateBusinessMutation,
} from "@/store/api/businessApi";
import { toForm, toPayload } from "../lib/details";

/** The business as saved, the unsaved changes over it, and saving both. */
export default function useBusinessDetails() {
  const { data, error, refetch } = useGetBusinessQuery();
  const [update, { error: saveError }] = useUpdateBusinessMutation();
  const [saving, setSaving] = useState(false);
  const form = useDraftForm(
    toForm(data?.business),
    fieldErrors(saveError),
    "fhint-business",
  );

  const onSave = async (event) => {
    event.preventDefault();
    setSaving(true);

    try {
      await update(toPayload(form.values, data?.business)).unwrap();
      // Then show what was stored: the server trims and sanitises.
      await refetch();
      form.reset();
      toast.success(__("Business details saved.", "foundhint-local-seo"));
    } catch {
      // Shown on the page.
    } finally {
      setSaving(false);
    }
  };

  return {
    ...form,
    loaded: Boolean(data),
    error,
    refetch,
    saving,
    saveError,
    onSave,
  };
}
