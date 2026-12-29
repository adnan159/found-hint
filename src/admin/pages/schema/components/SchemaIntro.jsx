import { __ } from "@wordpress/i18n";
import { BracesIcon } from "lucide-react";
import ExternalAction from "@/components/ExternalAction";
import Panel from "@/components/Panel";
import SoonTag from "@/components/SoonTag";
import { pluginFile } from "@/lib/bootstrap";
import { upgradeUrl } from "@/lib/pro";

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
  return (
    <Panel
      icon={BracesIcon}
      title={__("Schema Manager", "foundhint-local-seo")}
      after={<SoonTag kind="pro" />}
    >
      <div className="fhint:grid fhint:max-w-180 fhint:justify-items-start fhint:gap-3">
        <p className="fhint:m-0 fhint:text-sm fhint:leading-relaxed fhint:text-muted-strong">
          {__(
            "Schema is code on your website that tells search engines what your business is, where it is and when it is open. FoundHint Premium, a separate plugin, adds it to your site.",
            "foundhint-local-seo",
          )}
        </p>
        <ul className="fhint:m-0 fhint:grid fhint:list-disc fhint:gap-1.5 fhint:pl-5 fhint:text-sm fhint:leading-relaxed">
          {POINTS.map((point, index) => (
            <li key={index} className="fhint:m-0">
              {point()}
            </li>
          ))}
        </ul>
        <ExternalAction href={upgradeUrl()}>
          {__("Unlock with Premium", "foundhint-local-seo")}
        </ExternalAction>
      </div>

      <figure className="fhint:m-0 fhint:grid fhint:gap-2">
        <figcaption className="fhint:text-sm fhint:text-muted-strong">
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
    </Panel>
  );
}

export default SchemaIntro;
