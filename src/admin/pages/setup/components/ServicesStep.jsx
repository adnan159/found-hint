import { useState } from "react";
import { __, sprintf } from "@wordpress/i18n";
import { PlusIcon, Trash2Icon } from "lucide-react";
import ActionButton from "@/components/ActionButton";
import { TextField } from "@/components/FormField";
import { quietButton } from "@/pages/profile/styles";
import RequestError from "@/components/RequestError";
import {
  useCreateServiceMutation,
  useDeleteServiceMutation,
  useGetServicesQuery,
} from "@/store/api/servicesApi";
import StepActions from "./StepActions";

/**
 * A quick way to list what the business offers.
 *
 * Deliberately just names: setup is trying to get a useful list on the
 * board, and prices, links and descriptions are all editable later on the
 * Services screen. Each name is saved immediately through POST /services,
 * so nothing is lost if setup is abandoned midway.
 */
export function ServicesStep({ onDone, onBack, onSkip }) {
  const { data } = useGetServicesQuery();
  const [createService, { isLoading, error }] = useCreateServiceMutation();
  const [deleteService] = useDeleteServiceMutation();

  const [name, setName] = useState("");

  const services = data?.services ?? [];
  const limits = data?.limits;
  const canAdd = limits ? limits.can_add : true;

  const add = async (event) => {
    event.preventDefault();

    if (!name.trim()) {
      return;
    }

    try {
      await createService({ name: name.trim(), status: "active" }).unwrap();
      setName("");
    } catch {
      // Shown inline.
    }
  };

  return (
    <div className="fhint:flex fhint:flex-col fhint:gap-5">
      <RequestError error={error} />

      <form
        onSubmit={add}
        className="fhint:flex fhint:flex-wrap fhint:items-end fhint:gap-2.5"
      >
        <TextField
          id="setup-service"
          className="fhint:min-w-65 fhint:flex-1"
          title={__("Service name", "foundhint-local-seo")}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder={__("Routine check-up", "foundhint-local-seo")}
          disabled={!canAdd}
        />
        <ActionButton
          type="submit"
          disabled={isLoading || !canAdd || !name.trim()}
          className="fhint:min-h-10.5"
        >
          <PlusIcon className="fhint:size-3.5" />
          {__("Add Service", "foundhint-local-seo")}
        </ActionButton>
      </form>

      {services.length > 0 ? (
        <ul className="fhint:flex fhint:flex-col fhint:border fhint:border-border">
          {services.map((service) => (
            <li
              key={service.id}
              className="fhint:flex fhint:items-center fhint:gap-3 fhint:border-b fhint:border-b-border fhint:px-4 fhint:py-2.5 fhint:last:border-b-0"
            >
              <span className="fhint:text-sm fhint:font-bold">
                {service.name}
              </span>
              <button
                type="button"
                className={`${quietButton} fhint:ml-auto`}
                aria-label={sprintf(
                  /* translators: %s: service name. */
                  __("Remove %s", "foundhint-local-seo"),
                  service.name,
                )}
                onClick={() => deleteService(service.id)}
              >
                <Trash2Icon aria-hidden="true" className="fhint:size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="fhint:text-sm fhint:text-muted-strong">
          {__(
            "Nothing listed yet. Add the things people actually come to you for.",
            "foundhint-local-seo",
          )}
        </p>
      )}

      {!canAdd && limits ? (
        <p className="fhint:text-sm fhint:text-muted-strong">
          {sprintf(
            /* translators: %d: the maximum number of services on this site. */
            __(
              "That is all %d services this site allows.",
              "foundhint-local-seo",
            ),
            limits.limit,
          )}
        </p>
      ) : null}

      <form
        onSubmit={(event) => {
          event.preventDefault();
          onDone();
        }}
      >
        <StepActions
          isSaving={false}
          onBack={onBack}
          onSkip={onSkip}
          submitLabel={__("Continue", "foundhint-local-seo")}
        />
      </form>
    </div>
  );
}

export default ServicesStep;
