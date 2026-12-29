import { TagIcon } from "lucide-react";
import { __ } from "@wordpress/i18n";
import { cn } from "cn";
import { MAX_DESCRIPTION } from "../../../lib/service";
import { caption, muted } from "../../styles";
import EditorField from "./EditorField";
import EditorSection from "./EditorSection";
import ImageField from "./ImageField";

/**
 * 01 Service: name, category, description, status and image.
 *
 * @param {Object}  props
 * @param {Object}  props.form       `{ values, set, locked, errors, field,
 *                                   control, picker }` from the editor.
 * @param {boolean} props.fromGoogle The name came from the profile.
 * @param {Object}  props.options    The editor's options (categories,
 *                                   whether the page has a featured image,
 *                                   the list's Google photos).
 * @param {Object}  props.nameRef    Focused for a new service.
 */
export function BasicsSection({ form, fromGoogle, options, nameRef }) {
  const { values, set, locked, errors, field, control, picker } = form;
  const categories = options.categories ?? [];
  const length = values.description.length;

  return (
    <EditorSection
      icon={TagIcon}
      title={__("Service", "foundhint-local-seo")}
      hint={__(
        "What you offer, in the words customers use. The description should match what the service page says.",
        "foundhint-local-seo",
      )}
    >
      <div className="fhint:grid fhint:grid-cols-1 fhint:sm:grid-cols-2 fhint:gap-x-4 fhint:gap-y-5">
        <EditorField
          id={field("name")}
          label={__("Service name", "foundhint-local-seo")}
          badges={[
            ["required", __("Required", "foundhint-local-seo")],
            ...(fromGoogle
              ? [["google", __("From Google", "foundhint-local-seo")]]
              : []),
          ]}
          error={errors.name}
        >
          <input
            ref={nameRef}
            id={field("name")}
            type="text"
            value={values.name}
            disabled={locked}
            onChange={(event) => set({ name: event.target.value })}
            placeholder={__("e.g. Teeth whitening", "foundhint-local-seo")}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? field("name-error") : undefined}
            className={control("name")}
          />
        </EditorField>

        <EditorField
          id={field("type")}
          label={__("Service category", "foundhint-local-seo")}
          error={errors.service_type}
        >
          <input
            id={field("type")}
            type="text"
            list={field("types")}
            value={values.service_type}
            disabled={locked}
            onChange={(event) => set({ service_type: event.target.value })}
            placeholder={
              categories.length
                ? __("Pick or type a category", "foundhint-local-seo")
                : __("e.g. Orthodontics", "foundhint-local-seo")
            }
            aria-describedby={field("type-hint")}
            className={control("service_type")}
          />
          <datalist id={field("types")}>
            {categories.map((category) => (
              <option key={category} value={category} />
            ))}
          </datalist>
          <code id={field("type-hint")} className={caption}>
            serviceType
          </code>
        </EditorField>

        <EditorField
          id={field("description")}
          label={__("Short description", "foundhint-local-seo")}
          aside={
            <span
              className={cn(
                muted,
                length > MAX_DESCRIPTION &&
                  "fhint:font-bold fhint:text-destructive",
              )}
            >
              {`${length}/${MAX_DESCRIPTION}`}
            </span>
          }
          error={errors.description}
          className="fhint:col-span-full"
        >
          <textarea
            id={field("description")}
            rows={2}
            value={values.description}
            disabled={locked}
            onChange={(event) => set({ description: event.target.value })}
            placeholder={__(
              "One or two sentences on what's included.",
              "foundhint-local-seo",
            )}
            className={control("description")}
          />
        </EditorField>

        <EditorField
          id={field("status")}
          label={__("Status", "foundhint-local-seo")}
        >
          <select
            id={field("status")}
            value={values.status}
            disabled={locked}
            onChange={(event) => set({ status: event.target.value })}
            className={picker("status")}
          >
            <option value="active">
              {__("Active, publish it", "foundhint-local-seo")}
            </option>
            <option value="inactive">
              {__("Inactive, keep it off my site", "foundhint-local-seo")}
            </option>
          </select>
        </EditorField>

        <ImageField form={form} options={options} />
      </div>
    </EditorSection>
  );
}

export default BasicsSection;
