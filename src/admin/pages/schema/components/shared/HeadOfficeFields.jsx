import { useId } from "react";
import { __ } from "@wordpress/i18n";
import { cn } from "cn";
import { BADGES, fieldError, input, label, pill } from "../styles";

/**
 * A head office that isn't on Google, typed by hand: name, address, website.
 *
 * @param {Object}   props
 * @param {Object}   props.head      `{ name, address, website }`.
 * @param {Function} props.setHead   Its state setter.
 * @param {Object}   props.errors    Server errors by field.
 * @param {boolean}  [props.disabled]
 */
export function HeadOfficeFields({ head, setHead, errors, disabled = false }) {
  const id = useId();

  const fields = [
    [
      "name",
      __("Head office name", "foundhint-local-seo"),
      __("e.g. Smile Dental Ltd.", "foundhint-local-seo"),
    ],
    [
      "address",
      __("Address", "foundhint-local-seo"),
      __("Street, city", "foundhint-local-seo"),
    ],
    ["website", __("Website", "foundhint-local-seo"), "https://"],
  ];

  return (
    <div className="fhint:grid fhint:gap-4.5">
      {fields.map(([key, text, placeholder]) => (
        <div key={key} className="fhint:grid fhint:gap-1.5">
          <div className="fhint:flex fhint:items-center fhint:gap-2">
            <label htmlFor={`${id}-${key}`} className={label}>
              {text}
            </label>
            {key === "name" ? (
              <span className={cn(pill, BADGES.required)}>
                {__("Required", "foundhint-local-seo")}
              </span>
            ) : null}
          </div>
          <input
            id={`${id}-${key}`}
            type="text"
            disabled={disabled}
            value={head[key]}
            onChange={(event) =>
              setHead((current) => ({
                ...current,
                [key]: event.target.value,
              }))
            }
            placeholder={placeholder}
            required={key === "name"}
            aria-invalid={errors[key] ? true : undefined}
            aria-describedby={errors[key] ? `${id}-${key}-error` : undefined}
            className={input(errors[key] ? "missing" : "open")}
          />
          {errors[key] ? (
            <span id={`${id}-${key}-error`} role="alert" className={fieldError}>
              {errors[key]}
            </span>
          ) : null}
        </div>
      ))}
    </div>
  );
}

export default HeadOfficeFields;
