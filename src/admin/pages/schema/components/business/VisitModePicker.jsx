import { __ } from "@wordpress/i18n";
import { cn } from "cn";
import OptionCard from "../shared/OptionCard";
import { label } from "../styles";

const MODES = () => [
  [
    "storefront",
    __("This address (storefront or office)", "foundhint-local-seo"),
  ],
  [
    "service_area",
    __("Their location (service area only)", "foundhint-local-seo"),
  ],
];

/**
 * Customers visit you at: a storefront address, or — a service-area
 * business — wherever they are.
 */
export function VisitModePicker({ value, locked, onChange }) {
  return (
    <fieldset className="fhint:col-span-full fhint:m-0 fhint:grid fhint:gap-2 fhint:border-0 fhint:p-0">
      <legend
        className={cn(
          label,
          "fhint:float-left fhint:mb-1 fhint:w-full fhint:p-0",
        )}
      >
        {__("Customers visit you at", "foundhint-local-seo")}
      </legend>
      <div className="fhint:grid fhint:gap-2 fhint:sm:grid-cols-2">
        {MODES().map(([mode, text]) => (
          <OptionCard
            key={mode}
            name="fhint-visit-mode"
            checked={value === mode}
            disabled={locked}
            onPick={() => onChange(mode)}
            title={text}
          />
        ))}
      </div>
    </fieldset>
  );
}

export default VisitModePicker;
