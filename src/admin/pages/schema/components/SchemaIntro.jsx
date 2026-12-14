import { __ } from "@wordpress/i18n";
import { pluginFile } from "@/lib/bootstrap";
import { activateUrl, licenseInactive, upgradeUrl } from "@/lib/pro";
import { primaryButton } from "@/pages/profile/styles";

const POINTS = [
  () =>
    __(
      "Your business, branches and services described in schema.org terms, filled in from your Business Profile.",
      "foundhint-local-seo",
    ),
  () =>
    __(
      "Each branch and service published on its own page.",
      "foundhint-local-seo",
    ),
  () =>
    __(
      "A preview of the markup, and a check that your site prints it.",
      "foundhint-local-seo",
    ),
];

/**
 * A description of the add-on's Schema Manager: words, a picture and a
 * link. Nothing here is a control.
 */
export function SchemaIntro() {
  const inactive = Boolean(licenseInactive() && activateUrl());

  return (
    <section className="fhint:grid fhint:max-w-280 fhint:gap-6 fhint:border fhint:border-border fhint:bg-card fhint:p-6">
      <div className="fhint:grid fhint:max-w-180 fhint:justify-items-start fhint:gap-3">
        <h2 className="fhint:m-0 fhint:text-base fhint:font-bold">
          {__("Schema Manager", "foundhint-local-seo")}
        </h2>
        <p className="fhint:m-0 fhint:text-sm fhint:leading-relaxed fhint:text-muted-strong">
          {inactive
            ? __(
                "FoundHint Premium is installed; activate its licence to use the Schema Manager. Everything you saved comes back as it was.",
                "foundhint-local-seo",
              )
            : __(
                "Schema is code on your website that tells search engines what your business is, where it is and when it is open. FoundHint Premium, a separate plugin, adds it to your site.",
                "foundhint-local-seo",
              )}
        </p>
        {inactive ? (
          <a
            href={activateUrl()}
            className={`${primaryButton} fhint:text-primary-foreground! fhint:no-underline`}
          >
            {__("Activate licence", "foundhint-local-seo")}
          </a>
        ) : (
          <>
            <ul className="fhint:m-0 fhint:grid fhint:list-disc fhint:gap-1.5 fhint:pl-5 fhint:text-sm fhint:leading-relaxed">
              {POINTS.map((point, index) => (
                <li key={index} className="fhint:m-0">
                  {point()}
                </li>
              ))}
            </ul>
            <a
              href={upgradeUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className={`${primaryButton} fhint:text-primary-foreground! fhint:no-underline`}
            >
              {__("Unlock with Premium", "foundhint-local-seo")}
              <span className="fhint:sr-only">
                {__("(opens in a new tab)", "foundhint-local-seo")}
              </span>
            </a>
          </>
        )}
      </div>

      <figure className="fhint:m-0 fhint:grid fhint:gap-2">
        <figcaption className="fhint:text-[12.5px] fhint:text-muted-strong">
          {__(
            "Screenshot: the Schema Manager in FoundHint Premium.",
            "foundhint-local-seo",
          )}
        </figcaption>
        <img
          src={pluginFile("assets/images/schema-manager.webp")}
          alt={__(
            "Business details on the left and the markup they produce on the right.",
            "foundhint-local-seo",
          )}
          width="2208"
          height="1340"
          loading="lazy"
          className="fhint:h-auto fhint:w-full fhint:border fhint:border-border"
        />
      </figure>
    </section>
  );
}

export default SchemaIntro;
