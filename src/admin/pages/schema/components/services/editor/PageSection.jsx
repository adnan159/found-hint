import { FileTextIcon } from "lucide-react";
import { __ } from "@wordpress/i18n";
import { warningText } from "../../../lib/service";
import { chip, muted } from "../../styles";
import { EditorSection } from "./EditorSection";
import { FieldError } from "./FieldError";
import ServicePagePicker from "./ServicePagePicker";

const SOURCES = () => [
  ["wp", __("WordPress page", "foundhint-local-seo")],
  ["url", __("Enter a URL", "foundhint-local-seo")],
];

/**
 * 04 Service page: a WordPress page (searched) or a URL. Shows the address
 * it resolves to, and anything to check about it.
 *
 * @param {Object}   props
 * @param {Object}   props.form      From the editor.
 * @param {string}   props.resolved  The page's address, as last built.
 * @param {string}   props.pageTitle Its title.
 * @param {Object}   props.usedBy    Services already on each page, by id.
 * @param {Object[]} props.warnings  Warnings about the page.
 */
export function PageSection({ form, resolved, pageTitle, usedBy, warnings }) {
  const { values, set, locked, errors, control } = form;
  const page = values.page;

  const pickSource = (key) =>
    set({
      page: {
        mode: key,
        post_id: key === "wp" ? page.post_id : 0,
        // Switching to a URL starts from the page already in use.
        url: key === "url" ? page.url || resolved : "",
      },
      // A featured image belongs to a WordPress page.
      ...(key === "url" && values.image.mode === "featured"
        ? { image: { mode: "none", url: "" } }
        : {}),
    });

  return (
    <EditorSection
      icon={FileTextIcon}
      title={__("Service page", "foundhint-local-seo")}
      hint={__(
        "The page about this service. The schema is printed there, and its address becomes the service's identity.",
        "foundhint-local-seo",
      )}
    >
      <div
        className="fhint:flex fhint:gap-1.5"
        role="group"
        aria-label={__("Service page source", "foundhint-local-seo")}
      >
        {SOURCES().map(([key, text]) => (
          <button
            key={key}
            type="button"
            aria-pressed={page.mode === key}
            disabled={locked}
            onClick={() => pickSource(key)}
            className={chip(page.mode === key)}
          >
            {text}
          </button>
        ))}
      </div>

      {page.mode !== "wp" ? (
        <input
          type="url"
          value={page.url}
          disabled={locked}
          onChange={(event) =>
            set({ page: { mode: "url", post_id: 0, url: event.target.value } })
          }
          placeholder={`${window.location.origin}/services/…`}
          aria-label={__("Service page URL", "foundhint-local-seo")}
          aria-invalid={errors.page ? true : undefined}
          className={control("page")}
        />
      ) : locked ? (
        <span className={muted}>{pageTitle || resolved}</span>
      ) : (
        <ServicePagePicker form={form} usedBy={usedBy} />
      )}
      <FieldError messages={errors.page} />

      {resolved ? (
        <span className={muted}>
          {__("Primary landing page:", "foundhint-local-seo")}{" "}
          <code className="fhint:m-0 fhint:bg-transparent fhint:p-0 fhint:font-mono fhint:text-[12px] fhint:break-all">
            {resolved}
          </code>
        </span>
      ) : null}

      {warnings.length ? (
        <ul
          aria-live="polite"
          className="fhint:m-0 fhint:grid fhint:list-none fhint:gap-1.5 fhint:p-0"
        >
          {warnings.map((warning) => (
            <li
              key={warning.code}
              className="fhint:m-0 fhint:border fhint:border-warning-border fhint:bg-warning fhint:px-3 fhint:py-2 fhint:text-sm fhint:text-warning-foreground"
            >
              <span className="fhint:sr-only">
                {__("Check:", "foundhint-local-seo")}{" "}
              </span>
              {warningText(warning)}
            </li>
          ))}
        </ul>
      ) : null}
    </EditorSection>
  );
}

export default PageSection;
