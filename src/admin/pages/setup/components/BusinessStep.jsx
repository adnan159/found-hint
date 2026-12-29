import { __ } from "@wordpress/i18n";
import { SelectField, TextField } from "@/components/FormField";
import RequestError from "@/components/RequestError";
import useDraftForm from "@/hooks/useDraftForm";
import { businessTypes } from "@/lib/bootstrap";
import { fieldErrors } from "@/lib/errors";
import {
  useGetBusinessQuery,
  useUpdateBusinessMutation,
} from "@/store/api/businessApi";
import StepActions from "./StepActions";

/**
 * Business details.
 *
 * Saves through PUT /business — the same endpoint the Business details
 * screen uses — so there is one set of rules and re-running setup cannot
 * produce a different result from editing the screen directly.
 */
export function BusinessStep({ onDone, onBack, onSkip }) {
  const { data } = useGetBusinessQuery();
  const [updateBusiness, { isLoading, error }] = useUpdateBusinessMutation();
  const business = data?.business;
  const { values, field } = useDraftForm(
    {
      name: business?.name ?? "",
      business_type: business?.business_type ?? "",
      phone: business?.phone ?? "",
      email: business?.email ?? "",
      website: business?.website ?? "",
    },
    fieldErrors(error),
    "setup",
  );

  const onSubmit = async (event) => {
    event.preventDefault();

    try {
      await updateBusiness(values).unwrap();
      onDone();
    } catch {
      // Shown inline; staying on the step is what lets it be corrected.
    }
  };

  return (
    <form onSubmit={onSubmit} className="fhint:grid fhint:gap-5">
      <RequestError error={error} />

      <div className="fhint:grid fhint:gap-5 fhint:md:grid-cols-2">
        <TextField
          {...field("name")}
          className="fhint:md:col-span-2"
          title={__("Business name", "foundhint-local-seo")}
          hint={__("Exactly as customers know you.", "foundhint-local-seo")}
          required
        />
        <SelectField
          {...field("business_type")}
          title={__("Business type", "foundhint-local-seo")}
          hint={__("What kind of business this is.", "foundhint-local-seo")}
          placeholder={__("Choose a type", "foundhint-local-seo")}
          options={businessTypes}
        />
        <TextField
          {...field("phone")}
          type="tel"
          title={__("Phone", "foundhint-local-seo")}
        />
        <TextField
          {...field("email")}
          type="email"
          title={__("Email", "foundhint-local-seo")}
        />
        <TextField
          {...field("website")}
          type="url"
          placeholder="https://"
          title={__("Website", "foundhint-local-seo")}
        />
      </div>

      <StepActions isSaving={isLoading} onBack={onBack} onSkip={onSkip} />
    </form>
  );
}

export default BusinessStep;
