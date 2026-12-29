import { __ } from "@wordpress/i18n";
import { CompassIcon } from "lucide-react";
import { Link } from "react-router";
import ActionButton from "@/components/ActionButton";
import Panel from "@/components/Panel";
import ScreenTitleBar from "@/components/ScreenTitleBar";
import useSelectedLocation from "@/hooks/useSelectedLocation";
import { help } from "@/pages/profile/styles";

/** An address inside FoundHint that leads nowhere. */
export default function NotFound() {
  const { ready } = useSelectedLocation();

  return (
    <>
      <ScreenTitleBar
        title={__("Page not found", "foundhint-local-seo")}
        ready={ready}
      />
      <Panel
        icon={CompassIcon}
        title={__("There is nothing at this address", "foundhint-local-seo")}
        bodyClassName="fhint:justify-items-start"
      >
        <p className={`${help} fhint:m-0`}>
          {__(
            "The link may be old or mistyped. Nothing on your site has changed.",
            "foundhint-local-seo",
          )}
        </p>
        <ActionButton render={<Link to="/" />}>
          {__("Go to the Dashboard", "foundhint-local-seo")}
        </ActionButton>
      </Panel>
    </>
  );
}
