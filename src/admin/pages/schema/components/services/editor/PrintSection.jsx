import { __, sprintf } from "@wordpress/i18n";
import { cn } from "cn";
import { warningText } from "../../../lib/service";
import PlacementCards from "../../shared/PlacementCards";
import { panel, warningNote } from "../../styles";

/**
 * Where the service's schema is printed, and anything to check about it.
 *
 * @param {Object}   props
 * @param {Object}   props.form      From the editor.
 * @param {string}   props.pageTitle The service page's title.
 * @param {Object[]} props.warnings  Warnings about the placement.
 */
export function PrintSection({ form, pageTitle, warnings }) {
  const { values, set, locked } = form;

  return (
    <>
      <div className={cn(panel, "fhint:*:border-y-0")}>
        <PlacementCards
          title={__("Add this schema to", "foundhint-local-seo")}
          name={form.field("placement")}
          value={values.placement}
          postIds={values.post_ids}
          locked={locked}
          homeWarning={false}
          choices={[
            [
              "own_page",
              __("Its service page", "foundhint-local-seo"),
              pageTitle && values.page.mode === "wp"
                ? sprintf(
                    /* translators: %s: page title. */
                    __("Printed only on %s.", "foundhint-local-seo"),
                    pageTitle,
                  )
                : __(
                    "Printed only on the service page.",
                    "foundhint-local-seo",
                  ),
            ],
            [
              "chosen",
              __("Pages I choose", "foundhint-local-seo"),
              __("Pick the pages below.", "foundhint-local-seo"),
            ],
          ]}
          onChange={(next) => set({ placement: next })}
          onPages={(next) => set({ post_ids: next })}
        />
      </div>

      {warnings.map((warning) => (
        <p
          key={`${warning.code}-${warning.branch ?? ""}`}
          className={cn(warningNote, "fhint:m-0")}
        >
          {warningText(warning)}
        </p>
      ))}
    </>
  );
}

export default PrintSection;
