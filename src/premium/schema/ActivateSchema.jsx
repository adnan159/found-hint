import { __ } from "@wordpress/i18n";
import PageHeader from "@/components/PageHeader";
import { activateUrl } from "@/lib/pro";
import { muted, panel, panelTitle, primaryAction } from "./components/styles";

/** The Schema screen while FoundHint Premium's licence is not active. */
export function ActivateSchema() {
  return (
    <>
      <PageHeader title={__("Schema", "found-hint-premium")} />
      <section
        className={`${panel} fhint:grid fhint:max-w-160 fhint:justify-items-start fhint:gap-3 fhint:px-6 fhint:py-5`}
      >
        <h2 className={`${panelTitle} fhint:m-0`}>
          {__("Activate your licence", "found-hint-premium")}
        </h2>
        <p className={`${muted} fhint:m-0 fhint:leading-relaxed`}>
          {__(
            "FoundHint Premium is installed; activate its licence to use the Schema Manager. Everything you saved comes back as it was.",
            "found-hint-premium",
          )}
        </p>
        {activateUrl() ? (
          <a
            href={activateUrl()}
            className={`${primaryAction} fhint:text-primary-foreground! fhint:no-underline`}
          >
            {__("Activate licence", "found-hint-premium")}
          </a>
        ) : null}
      </section>
    </>
  );
}

export default ActivateSchema;
