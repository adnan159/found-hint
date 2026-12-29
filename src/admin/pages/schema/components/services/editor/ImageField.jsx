import { __ } from "@wordpress/i18n";
import { muted } from "../../styles";
import EditorField from "./EditorField";

/**
 * The service's image: none, the page's featured image, a photo from the
 * Google profile, or a URL.
 *
 * @param {Object} props
 * @param {Object} props.form    From the editor.
 * @param {Object} props.options The editor's options.
 */
export function ImageField({ form, options }) {
  const { values, set, locked, errors, field, control, picker } = form;
  // Design: the profile's Google photos are offered by name. A saved photo
  // no longer on the profile stays listed, so the choice still shows.
  const photos = [...(options.photos ?? [])];

  if (
    values.image.mode === "google" &&
    values.image.url &&
    !photos.some((photo) => photo.url === values.image.url)
  ) {
    photos.push({
      url: values.image.url,
      label: __("Google photo (saved)", "foundhint-local-seo"),
    });
  }

  const imageValue =
    values.image.mode === "google"
      ? `google:${values.image.url}`
      : values.image.mode;
  const pickImage = (choice) => {
    if (choice.startsWith("google:")) {
      set({ image: { mode: "google", url: choice.slice(7) } });
    } else if (choice === "url") {
      set({
        image: {
          mode: "url",
          url: values.image.mode === "url" ? values.image.url : "",
        },
      });
    } else {
      set({ image: { mode: choice, url: "" } });
    }
  };

  return (
    <>
      <EditorField
        id={field("image")}
        label={__("Image", "foundhint-local-seo")}
        badges={[["optional", __("Optional", "foundhint-local-seo")]]}
        error={values.image.mode === "url" ? null : errors.image}
      >
        <select
          id={field("image")}
          value={imageValue}
          disabled={locked}
          onChange={(event) => pickImage(event.target.value)}
          className={picker("image")}
        >
          <option value="none">{__("No image", "foundhint-local-seo")}</option>
          {values.page.mode === "wp" ? (
            <option value="featured">
              {__("Featured image of the service page", "foundhint-local-seo")}
            </option>
          ) : null}
          {photos.map((photo) => (
            <option key={photo.url} value={`google:${photo.url}`}>
              {photo.label}
            </option>
          ))}
          <option value="url">
            {__("Enter an image URL", "foundhint-local-seo")}
          </option>
        </select>
        {values.image.mode === "google" ? (
          <span className={muted}>
            {__(
              "Copied to your Media Library when you save, so your site serves it.",
              "foundhint-local-seo",
            )}
          </span>
        ) : null}
        {values.image.mode === "featured" && !options.featured ? (
          <span className="fhint:text-sm fhint:text-warning-foreground">
            {__(
              "The service page has no featured image yet, so none is printed.",
              "foundhint-local-seo",
            )}
          </span>
        ) : null}
      </EditorField>

      {values.image.mode === "url" ? (
        <EditorField
          id={field("image-url")}
          label={__("Image URL", "foundhint-local-seo")}
          className="fhint:col-span-full"
          error={errors.image}
        >
          <input
            id={field("image-url")}
            type="url"
            value={values.image.url}
            disabled={locked}
            onChange={(event) =>
              set({ image: { mode: "url", url: event.target.value } })
            }
            placeholder="https://"
            aria-invalid={errors.image ? true : undefined}
            aria-describedby={
              errors.image ? `${field("image-url")}-error` : undefined
            }
            className={control("image")}
          />
        </EditorField>
      ) : null}
    </>
  );
}

export default ImageField;
