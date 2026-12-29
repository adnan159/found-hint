import { __ } from "@wordpress/i18n";
import { AppWindowIcon, ChevronDownIcon } from "lucide-react";
import { cn } from "cn";
import Panel from "@/components/Panel";
import { panel, panelHeader, panelTitle } from "@/lib/panelStyles";
import { focus, help } from "@/pages/profile/styles";
import ClientForm from "./ClientForm";

/**
 * Whether the site signs in through FoundHint's connect service and has no
 * client of its own. Its client card is then optional: folded, and last.
 */
export const usesConnectService = (state) =>
  Boolean(state.connect_service && !state.client_id_hint);

/**
 * The site's own Google client.
 *
 * Folded away for a site connected through FoundHint's connect service,
 * which needs none; it stays for agencies that want their own Cloud project
 * and quota, and as a way back in if the service is ever unreachable. A site
 * that has already saved a client sees the ordinary card instead — nothing
 * is hidden from somebody relying on it.
 *
 * @param {Object} props
 * @param {Object} props.google From `useGoogleConnection`.
 */
export function ClientCard({ google }) {
  if (!usesConnectService(google.state)) {
    return (
      <Panel
        id="google-client"
        icon={AppWindowIcon}
        title={__("Google client", "foundhint-local-seo")}
        description={__(
          "This site uses your own Google Cloud project, so your data and your quota stay yours.",
          "foundhint-local-seo",
        )}
      >
        <ClientForm google={google} />
      </Panel>
    );
  }

  return (
    <details
      id="google-client"
      className={cn(panel, "fhint:group fhint:scroll-mt-6")}
    >
      <summary
        className={cn(
          panelHeader,
          "fhint:min-h-16 fhint:cursor-pointer fhint:list-none fhint:border-b-0 fhint:py-2 fhint:group-open:border-b-2 fhint:[&::-webkit-details-marker]:hidden",
          focus,
        )}
      >
        <span
          aria-hidden="true"
          className="fhint:grid fhint:size-5.5 fhint:flex-none fhint:place-items-center fhint:text-muted-strong"
        >
          <AppWindowIcon className="fhint:size-4" />
        </span>
        <span className="fhint:grid fhint:min-w-0 fhint:flex-1 fhint:gap-0.5">
          <strong className={panelTitle}>
            {__("Use your own Google client", "foundhint-local-seo")}
          </strong>
          <span className={help}>
            {__("Advanced. You do not need this.", "foundhint-local-seo")}
          </span>
        </span>
        <ChevronDownIcon
          aria-hidden="true"
          className="fhint:size-4 fhint:flex-none fhint:transition-transform fhint:group-open:rotate-180"
        />
      </summary>

      <div className="fhint:grid fhint:gap-4.5 fhint:p-5">
        <p className={cn(help, "fhint:m-0 fhint:max-w-[90ch]")}>
          {__(
            "FoundHint signs you in through its own Google client, and your data and quota stay yours either way. Enter a client from your own Google Cloud project only if you want this site to use that project — once saved, it is used instead of FoundHint's.",
            "foundhint-local-seo",
          )}
        </p>
        <ClientForm google={google} />
      </div>
    </details>
  );
}

export default ClientCard;
