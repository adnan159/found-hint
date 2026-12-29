import { __ } from "@wordpress/i18n";
import { PlugIcon } from "lucide-react";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import Panel from "@/components/Panel";
import RequestError from "@/components/RequestError";
import StatusDot from "@/components/StatusDot";
import { help, label } from "@/pages/profile/styles";
import DisconnectDialog from "./DisconnectDialog";

/** Who is signed in, and what they allowed. */
function AccountFacts({ state }) {
  const facts = [
    [
      __("Account", "foundhint-local-seo"),
      state.account_email || __("Unknown", "foundhint-local-seo"),
    ],
    [
      __("Permissions", "foundhint-local-seo"),
      <StatusDot key="dot" tone={state.can_manage_profile ? "ok" : "warn"}>
        {state.can_manage_profile
          ? __("Can manage your business profile", "foundhint-local-seo")
          : __("Cannot manage your business profile", "foundhint-local-seo")}
      </StatusDot>,
    ],
  ];

  return (
    <dl className="fhint:m-0 fhint:grid fhint:gap-px fhint:border fhint:border-border fhint:bg-border fhint:sm:grid-cols-2">
      {facts.map(([name, value]) => (
        <div
          key={name}
          className="fhint:grid fhint:min-w-0 fhint:gap-0.5 fhint:bg-card fhint:px-3.5 fhint:py-3"
        >
          <dt className={label}>{name}</dt>
          <dd className="fhint:m-0 fhint:text-sm fhint:break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * Signing in to Google, and out.
 *
 * @param {Object} props
 * @param {Object} props.google From `useGoogleConnection`.
 */
export function ConnectionCard({ google }) {
  const { state, connected } = google;

  return (
    <Panel
      id="google-connection"
      icon={PlugIcon}
      title={__("Connection", "foundhint-local-seo")}
      description={__(
        "Sign in with the Google account that manages your business.",
        "foundhint-local-seo",
      )}
      bodyClassName="fhint:gap-4.5"
    >
      <RequestError
        error={google.connectError}
        title={__("Could not start the sign-in", "foundhint-local-seo")}
      />

      {connected ? <AccountFacts state={state} /> : null}

      {/* The prototype's trust line, kept word for word: it is the sentence
          that answers the question people actually have when a plugin asks
          them to sign in to Google. */}
      <p className={`${help} fhint:m-0 fhint:max-w-[90ch]`}>
        {__(
          "You sign in on Google's own page. FoundHint never sees your password, and nothing on your profile changes without your confirmation.",
          "foundhint-local-seo",
        )}
      </p>

      <div className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-2">
        <GoogleSignInButton
          onClick={google.onConnect}
          disabled={google.connecting}
          isBusy={google.connecting}
          describedBy={
            state.configured ? undefined : "fhint-google-needs-client"
          }
          label={
            connected
              ? __("Reconnect with Google", "foundhint-local-seo")
              : __("Continue with Google", "foundhint-local-seo")
          }
        />
        {connected ? (
          <DisconnectDialog
            disconnecting={google.disconnecting}
            onDisconnect={google.onDisconnect}
          />
        ) : null}
      </div>

      {state.configured ? null : (
        <p id="fhint-google-needs-client" className={`${help} fhint:m-0`}>
          {__(
            "Add your Google client ID and secret above first — this button will take you to them.",
            "foundhint-local-seo",
          )}
        </p>
      )}
    </Panel>
  );
}

export default ConnectionCard;
