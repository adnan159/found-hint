import { focus } from "@/pages/profile/styles";
import { __ } from "@wordpress/i18n";
import { cn } from "cn";
import { ChevronDownIcon, ReceiptIcon } from "lucide-react";
import { useState } from "react";
import { pricingSummary } from "../../../lib/service";
import { muted, panel, panelTitle } from "../../styles";
import PricingFields from "./PricingFields";

/**
 * Optional details, a card folded away with the price summed up in a line:
 * pricing model, price (or a range) and currency.
 */
export function OptionalDetails({ form }) {
  const { values, field } = form;
  const [open, setOpen] = useState(false);
  const pricing = values.pricing;

  return (
    <section className={cn(panel, "fhint:min-w-0")}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={field("optional")}
        onClick={() => setOpen((current) => !current)}
        className={cn(
          "fhint:flex fhint:w-full fhint:cursor-pointer fhint:flex-wrap fhint:items-center fhint:gap-3 fhint:border-0 fhint:bg-transparent fhint:px-5.5 fhint:py-4.5 fhint:text-left fhint:text-foreground",
          open && "fhint:border-b-2 fhint:border-b-border",
          focus,
        )}
      >
        <span
          aria-hidden="true"
          className="fhint:grid fhint:size-5.5 fhint:flex-none fhint:place-items-center fhint:text-muted-strong"
        >
          <ReceiptIcon className="fhint:size-4" />
        </span>
        <strong className={panelTitle}>
          {__("Optional details", "foundhint-local-seo")}
        </strong>
        <span className={cn(muted, "fhint:flex-1")}>
          {pricingSummary(pricing)}
        </span>
        <ChevronDownIcon
          aria-hidden="true"
          className={cn(
            "fhint:size-4 fhint:transition-transform",
            open && "fhint:rotate-180",
          )}
        />
      </button>

      {open ? (
        <div
          id={field("optional")}
          className="fhint:grid fhint:grid-cols-1 fhint:sm:grid-cols-2 fhint:gap-4.5 fhint:p-5"
        >
          <PricingFields form={form} />
        </div>
      ) : null}
    </section>
  );
}

export default OptionalDetails;
