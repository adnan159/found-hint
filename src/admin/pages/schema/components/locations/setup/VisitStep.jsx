import { useId } from "react";
import { __ } from "@wordpress/i18n";
import { Building2Icon } from "lucide-react";
import { muted } from "../../styles";
import OptionCard from "../../shared/OptionCard";

/** Step 2: whether customers visit the main business. */
export function VisitStep({ form }) {
  const id = useId();
  const address = form.manual
    ? form.head.address || __("Not on Google", "foundhint-local-seo")
    : form.chosen?.address;

  return (
    <>
      <div className="fhint:flex fhint:items-center fhint:gap-3 fhint:border fhint:border-border fhint:bg-muted/50 fhint:px-3.5 fhint:py-3">
        <Building2Icon
          aria-hidden="true"
          className="fhint:size-4 fhint:flex-none fhint:text-muted-strong"
        />
        <span className="fhint:grid fhint:min-w-0 fhint:gap-0.5">
          <strong className="fhint:text-sm">{form.mainName}</strong>
          <span className={muted}>{address}</span>
        </span>
      </div>
      <div
        role="radiogroup"
        aria-label={__("Do customers visit it?", "foundhint-local-seo")}
        className="fhint:grid fhint:gap-2"
      >
        {[
          [
            "yes",
            __("Yes, customers visit", "foundhint-local-seo"),
            "LocalBusiness",
            __(
              "Described as a local business with its address, opening hours and map pin.",
              "foundhint-local-seo",
            ),
          ],
          [
            "no",
            __("No, head office only", "foundhint-local-seo"),
            "Organization",
            __(
              "Company details only, with no address or hours. Your branches carry the customer visits.",
              "foundhint-local-seo",
            ),
          ],
        ].map(([key, text, code, body]) => (
          <OptionCard
            key={key}
            name={id}
            checked={form.visit === key}
            onPick={() => form.setVisit(key)}
            title={text}
            tag={
              <code className="fhint:m-0 fhint:bg-transparent fhint:p-0 fhint:font-mono fhint:text-[12px] fhint:text-muted-strong">
                {code}
              </code>
            }
            body={body}
          />
        ))}
      </div>
    </>
  );
}

export default VisitStep;
