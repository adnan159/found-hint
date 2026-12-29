import ServiceRow from "./services/ServiceRow";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { __, sprintf } from "@wordpress/i18n";
import { cn } from "cn";
import NoticeBar from "@/components/NoticeBar";
import ServiceDialog from "./ServiceDialog";
import { errorText, help, primaryButton } from "../styles";

const DEFAULT_CURRENCY = "USD";

const blank = (currency) => ({
  name: "",
  description: "",
  price: "",
  currency,
  status: "active",
  google_item_type: "",
  google_service_type_id: "",
});

// The errors of one row, with its `items.N.` prefix taken off.
function rowErrors(errors, index) {
  const prefix = `items.${index}`;

  return Object.entries(errors ?? {})
    .filter(([key]) => key === prefix || key.startsWith(`${prefix}.`))
    .map(([, message]) => message);
}

/**
 * What the business offers.
 *
 * The design's "Import CSV" and "Write missing descriptions" are left out —
 * there is nothing behind either yet.
 */
export function ServicesSection({ model, onChange, errors, services }) {
  const [editing, setEditing] = useState(null);

  const limits = services?.limits ?? {};
  const limit = limits.unlimited ? 0 : (limits.limit ?? 0);
  // The limit counts what would be saved, so the Add button answers for the
  // list as it stands on screen and not as it was last stored.
  const full = limit > 0 && model.length >= limit;
  const currency =
    model.find((item) => item.currency)?.currency ?? DEFAULT_CURRENCY;

  const save = (value) => {
    onChange(
      editing.index === null
        ? [...model, value]
        : model.map((item, at) => (at === editing.index ? value : item)),
    );
    setEditing(null);
  };

  return (
    <>
      <div className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-3">
        <p
          className={cn(
            help,
            "fhint:m-0 fhint:min-w-0 fhint:flex-1 fhint:text-sm",
          )}
        >
          {__("Services shown on your Google profile.", "foundhint-local-seo")}
        </p>
        <button
          type="button"
          disabled={full}
          onClick={() => setEditing({ index: null, draft: blank(currency) })}
          className={primaryButton}
        >
          <PlusIcon aria-hidden="true" className="fhint:size-3.5" />
          {__("Add Service", "foundhint-local-seo")}
        </button>
      </div>

      {errors?.items ? (
        <span role="alert" className={errorText}>
          {errors.items}
        </span>
      ) : null}

      {model.length ? (
        <ul className="fhint:m-0 fhint:list-none fhint:border fhint:border-border fhint:p-0">
          {model.map((item, index) => (
            <ServiceRow
              key={item.id ?? `new-${index}`}
              item={item}
              problems={rowErrors(errors, index)}
              onEdit={() => setEditing({ index, draft: item })}
              onRemove={() => onChange(model.filter((_, at) => at !== index))}
            />
          ))}
        </ul>
      ) : (
        <div className="fhint:border fhint:border-dashed fhint:border-input fhint:px-5 fhint:py-7 fhint:text-center">
          <strong className="fhint:block fhint:text-sm">
            {__("No services added yet", "foundhint-local-seo")}
          </strong>
          <span className={help}>
            {__(
              "Press Add Service to list what you offer. Use the words customers would search for.",
              "foundhint-local-seo",
            )}
          </span>
        </div>
      )}

      {full ? (
        <NoticeBar>
          {sprintf(
            /* translators: %d: the most services this site allows. */
            __(
              "This site allows up to %d services, and all of them are in use.",
              "foundhint-local-seo",
            ),
            limit,
          )}
        </NoticeBar>
      ) : null}

      {editing ? (
        <ServiceDialog
          draft={editing.draft}
          isNew={editing.index === null}
          googleTypes={services?.google_types ?? []}
          // A ready-made service can be listed once; the ones other rows
          // already use are not offered again.
          taken={model
            .filter((_, at) => at !== editing.index)
            .map((item) => item.google_service_type_id)
            .filter(Boolean)}
          onClose={() => setEditing(null)}
          onSave={save}
        />
      ) : null}
    </>
  );
}

export default ServicesSection;
