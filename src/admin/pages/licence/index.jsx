import { __ } from "@wordpress/i18n";
import PageHeader from "@/components/PageHeader";
import { licensePageUrl } from "@/lib/pro";
import { primaryButton } from "@/pages/profile/styles";
import BuyPremium from "./components/BuyPremium";

/**
 * Licence. With FoundHint Premium installed the sidebar opens Freemius's
 * licence page in a new tab, so this screen is only reached by a link
 * straight to it: it offers that page. Without Premium, what it adds and
 * where to buy it.
 */
export default function LicencePage() {
  const url = licensePageUrl();

  return (
    <>
      <PageHeader title={__("Licence", "foundhint-local-seo")} />
      {url ? (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className={`${primaryButton} fhint:justify-self-start fhint:text-primary-foreground! fhint:no-underline`}
        >
          {__("Open the licence page", "foundhint-local-seo")}
          <span className="fhint:sr-only">
            {__("(opens in a new tab)", "foundhint-local-seo")}
          </span>
        </a>
      ) : (
        <BuyPremium />
      )}
    </>
  );
}
