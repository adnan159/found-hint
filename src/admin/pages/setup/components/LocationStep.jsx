import { __ } from "@wordpress/i18n";
import { TextField } from "@/components/FormField";
import RequestError from "@/components/RequestError";
import useDraftForm from "@/hooks/useDraftForm";
import { fieldErrors } from "@/lib/errors";
import {
  useCreateLocationMutation,
  useGetLocationsQuery,
  useUpdateLocationMutation,
} from "@/store/api/locationsApi";
import StepActions from "./StepActions";

/**
 * The address customers visit.
 *
 * Creates the location on first save and updates it afterwards, so
 * stepping back and forth through setup cannot leave duplicates behind.
 */
export function LocationStep({ onDone, onBack, onSkip }) {
  const { data } = useGetLocationsQuery();
  const [createLocation, createState] = useCreateLocationMutation();
  const [updateLocation, updateState] = useUpdateLocationMutation();

  const existing = data?.locations?.[0];
  const { isLoading, error } = existing ? updateState : createState;
  const { values, field } = useDraftForm(
    {
      name: existing?.name ?? "",
      address_line_1: existing?.address_line_1 ?? "",
      city: existing?.city ?? "",
      region: existing?.region ?? "",
      postal_code: existing?.postal_code ?? "",
      country: existing?.country ?? "",
    },
    fieldErrors(error),
    "setup-location",
  );

  const onSubmit = async (event) => {
    event.preventDefault();

    try {
      if (existing) {
        await updateLocation({ id: existing.id, ...values }).unwrap();
      } else {
        await createLocation(values).unwrap();
      }

      onDone();
    } catch {
      // Shown inline.
    }
  };

  return (
    <form onSubmit={onSubmit} className="fhint:grid fhint:gap-5">
      <RequestError error={error} />

      <div className="fhint:grid fhint:gap-5 fhint:md:grid-cols-2">
        <TextField
          {...field("name")}
          className="fhint:md:col-span-2"
          title={__("Location name", "foundhint-local-seo")}
          hint={__(
            "Something you would recognise, like Downtown or Main Office.",
            "foundhint-local-seo",
          )}
          required
        />
        <TextField
          {...field("address_line_1")}
          className="fhint:md:col-span-2"
          title={__("Street address", "foundhint-local-seo")}
        />
        <TextField
          {...field("city")}
          title={__("City", "foundhint-local-seo")}
        />
        <TextField
          {...field("region")}
          title={__("State or region", "foundhint-local-seo")}
        />
        <TextField
          {...field("postal_code")}
          title={__("Postal code", "foundhint-local-seo")}
        />
        <TextField
          {...field("country")}
          title={__("Country", "foundhint-local-seo")}
          hint={__("Two-letter country code.", "foundhint-local-seo")}
          placeholder="US"
          maxLength={2}
        />
      </div>

      <StepActions isSaving={isLoading} onBack={onBack} onSkip={onSkip} />
    </form>
  );
}

export default LocationStep;
