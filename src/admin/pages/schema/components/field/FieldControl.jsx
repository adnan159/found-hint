import { __ } from "@wordpress/i18n";
import { cn } from "cn";
import { CONTACT_TYPES } from "../../lib/business";
import { priceOptions } from "../../lib/field";
import FieldSelect from "./FieldSelect";
import HoursGrid from "./HoursGrid";
import { input } from "../styles";
import ImagePicker from "./ImagePicker";
import LogoPicker from "./LogoPicker";
import TopicsField from "./TopicsField";

const TEXT_TYPES = { url: "url", tel: "tel", email: "email" };

// Hints for fields whose format is not obvious from the label.
const PLACEHOLDERS = {
  founding_date: () => "YYYY-MM-DD",
  contact_languages: () => __("e.g. English, Bengali", "foundhint-local-seo"),
  alternate_name: () => __("Another name people use", "foundhint-local-seo"),
};

/**
 * The control for one field, by its `input` kind: topics, the week's hours, a
 * textarea (or one link per line), a price range, the logo, photos, or a
 * text box.
 */
export function FieldControl({
  id,
  field,
  value,
  status,
  describedBy,
  photos,
  onChange,
}) {
  const { readOnly, tone } = status;
  const invalid = tone === "missing" ? true : undefined;

  // Sent as `lines`, like the profile links, but a topic is a word or two:
  // chips in one line instead of a tall box.
  if (field.key === "knows_about") {
    return (
      <TopicsField
        id={id}
        value={value}
        readOnly={readOnly}
        invalid={invalid}
        describedBy={describedBy}
        onChange={onChange}
      />
    );
  }

  switch (field.input) {
    case "hours":
      return <HoursGrid hours={value} />;

    case "textarea":
    case "lines":
      return (
        <textarea
          id={id}
          rows={3}
          value={value ?? ""}
          readOnly={readOnly}
          // Nothing to type: keep the keyboard on fields that take input.
          tabIndex={readOnly ? -1 : undefined}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          placeholder={
            field.input === "lines"
              ? field.key === "areas_served"
                ? __("One place per line", "foundhint-local-seo")
                : __(
                    "One link per line, starting with https://",
                    "foundhint-local-seo",
                  )
              : undefined
          }
          className={cn(input(tone), "fhint:resize-y")}
        />
      );

    case "price":
    case "select": {
      const price = field.input === "price";

      return (
        <FieldSelect
          id={id}
          value={value}
          options={
            price
              ? priceOptions(value)
              : CONTACT_TYPES.map(([key, text]) => [key, text()])
          }
          emptyLabel={
            price
              ? __("Not set", "foundhint-local-seo")
              : __("None", "foundhint-local-seo")
          }
          status={status}
          invalid={invalid}
          describedBy={describedBy}
          onChange={onChange}
        />
      );
    }

    case "media":
      return (
        <LogoPicker
          id={id}
          value={value ?? ""}
          readOnly={readOnly}
          onChange={onChange}
          describedBy={describedBy}
        />
      );

    case "images":
      return (
        <ImagePicker
          id={id}
          value={Array.isArray(value) ? value : []}
          photos={photos}
          readOnly={readOnly}
          onChange={onChange}
          describedBy={describedBy}
        />
      );

    default:
      return (
        <input
          id={id}
          type={TEXT_TYPES[field.input] ?? "text"}
          placeholder={PLACEHOLDERS[field.key]?.()}
          inputMode={field.input === "number" ? "decimal" : undefined}
          value={value ?? ""}
          readOnly={readOnly}
          tabIndex={readOnly ? -1 : undefined}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          className={input(tone)}
        />
      );
  }
}

export default FieldControl;
