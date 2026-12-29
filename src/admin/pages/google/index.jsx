import { __ } from "@wordpress/i18n";
import NoticeBar from "@/components/NoticeBar";
import ScreenTitleBar from "@/components/ScreenTitleBar";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import useSelectedLocation from "@/hooks/useSelectedLocation";
import ClientCard, { usesConnectService } from "./components/ClientCard";
import ConnectionCard from "./components/ConnectionCard";
import GoogleStatus from "@/components/GoogleStatus";
import CardSkeleton from "@/components/CardSkeleton";
import LoadError from "@/components/LoadError";
import ProfileCards from "./components/ProfileCards";
import useGoogleConnection from "./hooks/useGoogleConnection";

/**
 * The Google Business Profile connection.
 *
 * In the order things are done: an OAuth client, when the site uses its own,
 * then signing in with it, then the profiles it manages. The screen never
 * displays a secret — the server has no route that returns one, so there is
 * nothing here to accidentally render.
 */
export default function GooglePage() {
  const google = useGoogleConnection();
  const { ready } = useSelectedLocation();
  const { state, notice } = google;
  const clientLast = state ? usesConnectService(state) : false;

  return (
    <>
      <ScreenTitleBar
        title={__("Google Business Profile", "foundhint-local-seo")}
        hint={__(
          "Connect the Google account that manages your business, so FoundHint can see how Google shows you today.",
          "foundhint-local-seo",
        )}
        ready={ready}
        actions={state ? <GoogleStatus status={state.status} /> : null}
      />

      {state ? (
        <div className="fhint:grid fhint:grid-cols-[minmax(0,1fr)] fhint:gap-5">
          {notice ? (
            <Alert variant="destructive" role="alert">
              <AlertTitle>
                {__("That did not work", "foundhint-local-seo")}
              </AlertTitle>
              <AlertDescription>{notice.message}</AlertDescription>
            </Alert>
          ) : null}

          {state.status === "needs_reconnect" ? (
            <NoticeBar>
              {__(
                "This connection is missing permission to manage your business profile. Connect again and accept all the requested permissions.",
                "foundhint-local-seo",
              )}
            </NoticeBar>
          ) : null}

          {clientLast ? null : <ClientCard google={google} />}
          <ConnectionCard google={google} />
          <ProfileCards isConnected={google.connected} />
          {clientLast ? <ClientCard google={google} /> : null}
        </div>
      ) : google.error ? (
        <LoadError
          error={google.error}
          title={__(
            "Your Google connection could not be loaded",
            "foundhint-local-seo",
          )}
          onRetry={google.refetch}
        />
      ) : (
        <CardSkeleton cards={[2, 3, 3]} />
      )}
    </>
  );
}
