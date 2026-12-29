import { __ } from "@wordpress/i18n";
import { cn } from "cn";
import HeadOfficeFields from "../../shared/HeadOfficeFields";
import { linkAction, muted } from "../../styles";

/** Step 1, by hand: a head office that has no Google profile. */
export function HeadOfficeForm({ form }) {
  return (
    <>
      <HeadOfficeFields
        head={form.head}
        setHead={form.setHead}
        errors={form.errors}
      />
      <span className={muted}>
        {__(
          "Every Google profile becomes a branch or a separate business, linked to this head office.",
          "foundhint-local-seo",
        )}
      </span>
      <button
        type="button"
        onClick={form.pickProfile}
        className={cn(linkAction, "fhint:justify-self-start")}
      >
        {__("Choose a Google Profile Instead", "foundhint-local-seo")}
      </button>
    </>
  );
}

export default HeadOfficeForm;
