import { __ } from "@wordpress/i18n";
import { KeyRoundIcon } from "lucide-react";
import ExternalAction from "@/components/ExternalAction";
import Panel from "@/components/Panel";
import ScreenTitleBar from "@/components/ScreenTitleBar";
import useSelectedLocation from "@/hooks/useSelectedLocation";
import { licensePageUrl } from "@/lib/pro";
import { help } from "@/pages/profile/styles";
import BuyPremium from "./components/BuyPremium";

/**
 * Licence. With FoundHint Premium installed the sidebar opens Freemius's
 * licence page in a new tab, so this screen is only reached by a link
 * straight to it: it offers that page. Without Premium, what it adds and
 * where to buy it.
 */
export default function LicencePage() {
  const { ready } = useSelectedLocation();
  const url = licensePageUrl();

  return (
    <>
      <ScreenTitleBar
        title={__("Licence", "foundhint-local-seo")}
        hint={__(
          "FoundHint works fully on its own. A licence is only for FoundHint Premium, a separate plugin.",
          "foundhint-local-seo",
        )}
        ready={ready}
      />
      {url ? (
        <Panel
          icon={KeyRoundIcon}
          title={__("Your licence", "foundhint-local-seo")}
          bodyClassName="fhint:justify-items-start"
        >
          <p className={`${help} fhint:m-0`}>
            {__(
              "Your FoundHint Premium licence is on its own page.",
              "foundhint-local-seo",
            )}
          </p>
          <ExternalAction href={url}>
            {__("Open the Licence Page", "foundhint-local-seo")}
          </ExternalAction>
        </Panel>
      ) : (
        <BuyPremium />
      )}
    </>
  );
}
