import { __ } from "@wordpress/i18n";
import { TriangleAlertIcon } from "lucide-react";
import { Link } from "react-router";
import ActionButton from "@/components/ActionButton";
import Panel from "@/components/Panel";
import { help } from "@/pages/profile/styles";

/**
 * A screen that broke while drawing. It replaces the whole shell, sidebar
 * included, so it uses nothing the shell provides.
 */
export default function RouteError() {
  return (
    <div
      role="alert"
      className="fhint:min-h-[calc(100vh-32px)] fhint:border-t fhint:border-t-border fhint:bg-background fhint:p-6 fhint:font-sans fhint:text-foreground"
    >
      <Panel
        icon={TriangleAlertIcon}
        title={__("This screen could not be shown", "foundhint-local-seo")}
        bodyClassName="fhint:justify-items-start"
      >
        <p className={`${help} fhint:m-0`}>
          {__(
            "Something went wrong while drawing it. Your saved details are not affected.",
            "foundhint-local-seo",
          )}
        </p>
        <div className="fhint:flex fhint:flex-wrap fhint:gap-2">
          <ActionButton onClick={() => window.location.reload()}>
            {__("Reload the Page", "foundhint-local-seo")}
          </ActionButton>
          <ActionButton variant="outline" render={<Link to="/" />}>
            {__("Go to the Dashboard", "foundhint-local-seo")}
          </ActionButton>
        </div>
      </Panel>
    </div>
  );
}
