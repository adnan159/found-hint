import { __ } from "@wordpress/i18n";
import { Building2Icon } from "lucide-react";
import { SelectField, TextField } from "@/components/FormField";
import Panel from "@/components/Panel";
import { businessTypes } from "@/lib/bootstrap";

/** The business's names, type, category and description. */
export function IdentityCard({ field }) {
  return (
    <Panel
      icon={Building2Icon}
      title={__("Name and type", "foundhint-local-seo")}
      description={__(
        "How your business is identified.",
        "foundhint-local-seo",
      )}
      bodyClassName="fhint:md:grid-cols-2"
    >
      <TextField
        {...field("name")}
        title={__("Business name", "foundhint-local-seo")}
        hint={__("The name customers know you by.", "foundhint-local-seo")}
        required
      />
      <TextField
        {...field("legal_name")}
        title={__("Legal name", "foundhint-local-seo")}
        hint={__(
          "Only if it differs from the trading name.",
          "foundhint-local-seo",
        )}
      />
      <SelectField
        {...field("business_type")}
        title={__("Business type", "foundhint-local-seo")}
        hint={__("The closest match to what you do.", "foundhint-local-seo")}
        placeholder={__("Choose a type", "foundhint-local-seo")}
        options={businessTypes}
      />
      <TextField
        {...field("primary_category")}
        title={__("Primary category", "foundhint-local-seo")}
        hint={__(
          "In your own words, e.g. Grocery Store.",
          "foundhint-local-seo",
        )}
      />
      <TextField
        {...field("description")}
        rows={4}
        className="fhint:md:col-span-2"
        title={__("Description", "foundhint-local-seo")}
        hint={__(
          "A short summary of what you do and who you serve.",
          "foundhint-local-seo",
        )}
      />
    </Panel>
  );
}

export default IdentityCard;
