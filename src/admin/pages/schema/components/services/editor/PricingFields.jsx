import { __ } from "@wordpress/i18n";
import { currencyOptions } from "../../../lib/service";
import EditorField from "./EditorField";

/** Pricing: the model, then the price (or a range) and its currency. */
export function PricingFields({ form }) {
  const { values, set, locked, errors, field, control, picker } = form;
  const pricing = values.pricing;
  const priced = pricing.model !== "none";
  const setPricing = (changes) => set({ pricing: { ...pricing, ...changes } });

  const priceLabels = {
    range: __("From", "foundhint-local-seo"),
    from: __("Starting price", "foundhint-local-seo"),
    fixed: __("Price", "foundhint-local-seo"),
  };
  // [pricing key, its error's key, label]
  const amounts = [
    ...(priced
      ? [["price", "price", priceLabels[pricing.model] ?? priceLabels.fixed]]
      : []),
    ...(pricing.model === "range"
      ? [["max", "price_max", __("Up to", "foundhint-local-seo")]]
      : []),
  ];

  return (
    <>
      <EditorField
        id={field("pricing")}
        label={__("Pricing", "foundhint-local-seo")}
        hint={__(
          "Only publish a price you would honour. The price is shared with your Business Profile's service list.",
          "foundhint-local-seo",
        )}
      >
        <select
          id={field("pricing")}
          value={pricing.model}
          disabled={locked}
          onChange={(event) => setPricing({ model: event.target.value })}
          className={picker("pricing")}
        >
          <option value="none">{__("No price", "foundhint-local-seo")}</option>
          <option value="fixed">
            {__("Fixed price", "foundhint-local-seo")}
          </option>
          <option value="from">
            {__("Starting at", "foundhint-local-seo")}
          </option>
          <option value="range">
            {__("Price range", "foundhint-local-seo")}
          </option>
        </select>
      </EditorField>

      {amounts.map(([key, errorKey, text]) => (
        <EditorField
          key={key}
          id={field(key)}
          label={text}
          error={errors[errorKey]}
        >
          <input
            id={field(key)}
            type="text"
            inputMode="decimal"
            value={pricing[key]}
            disabled={locked}
            onChange={(event) => setPricing({ [key]: event.target.value })}
            aria-invalid={errors[errorKey] ? true : undefined}
            aria-describedby={
              errors[errorKey] ? `${field(key)}-error` : undefined
            }
            className={control(errorKey)}
          />
        </EditorField>
      ))}

      {priced ? (
        <EditorField
          id={field("currency")}
          label={__("Currency", "foundhint-local-seo")}
          error={errors.currency}
        >
          <select
            id={field("currency")}
            value={pricing.currency}
            disabled={locked}
            onChange={(event) => setPricing({ currency: event.target.value })}
            className={picker("currency")}
          >
            {currencyOptions(pricing.currency).map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
        </EditorField>
      ) : null}
    </>
  );
}

export default PricingFields;
