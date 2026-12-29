import { __, sprintf } from "@wordpress/i18n";
import { ExternalLinkIcon } from "lucide-react";
import { cn } from "cn";
import RequestError from "@/components/RequestError";
import { dialogButton, primaryAction } from "@/lib/panelStyles";
import { help, input, label } from "@/pages/profile/styles";
import RedirectUri from "./RedirectUri";

const GOOGLE_CONSOLE_URL = "https://console.cloud.google.com/apis/credentials";

const FIELD = "fhint:grid fhint:min-w-0 fhint:content-start fhint:gap-1.5";

/**
 * The site's own Google Cloud client: the address Google needs, and the id
 * and secret it gives back. The secret is write-only — the server has no
 * route that returns one.
 *
 * @param {Object} props
 * @param {Object} props.google From `useGoogleConnection`.
 */
export function ClientForm({ google }) {
  const { state, form, setField, savingCredentials } = google;

  return (
    <form
      onSubmit={google.onSaveCredentials}
      className="fhint:m-0 fhint:grid fhint:gap-4.5"
    >
      <RequestError error={google.saveError} />

      <div className={FIELD}>
        <span className={label}>
          {__("Redirect URI", "foundhint-local-seo")}
        </span>
        <RedirectUri value={state.redirect_uri} />
        <span className={help}>
          {__(
            "Add this to your OAuth client in Google Cloud under Authorised redirect URIs, exactly as shown. A mismatch here is the usual reason a first connection fails.",
            "foundhint-local-seo",
          )}
        </span>
      </div>

      <div className="fhint:grid fhint:gap-4.5 fhint:lg:grid-cols-2">
        <div className={FIELD}>
          <label htmlFor="google-client-id" className={label}>
            {__("Client ID", "foundhint-local-seo")}
          </label>
          <input
            id="google-client-id"
            type="text"
            value={form.client_id}
            autoComplete="off"
            onChange={(event) => setField("client_id", event.target.value)}
            placeholder={
              state.client_id_hint ||
              "1234567890-abc.apps.googleusercontent.com"
            }
            aria-describedby="google-client-id-help"
            className={input}
          />
          <span id="google-client-id-help" className={help}>
            {state.client_id_hint
              ? sprintf(
                  /* translators: %s: the start of the stored client id. */
                  __(
                    "Currently %s — leave blank to keep it.",
                    "foundhint-local-seo",
                  ),
                  state.client_id_hint,
                )
              : __(
                  "From your OAuth client in Google Cloud.",
                  "foundhint-local-seo",
                )}
          </span>
        </div>

        <div className={FIELD}>
          <label htmlFor="google-client-secret" className={label}>
            {__("Client secret", "foundhint-local-seo")}
          </label>
          <input
            id="google-client-secret"
            type="password"
            autoComplete="new-password"
            value={form.client_secret}
            onChange={(event) => setField("client_secret", event.target.value)}
            aria-describedby="google-client-secret-help"
            className={input}
          />
          <span id="google-client-secret-help" className={help}>
            {/* A client id of its own means a secret is stored with it: the
                connect service makes `configured` true without either. */}
            {state.client_id_hint
              ? __(
                  "A secret is stored. It is never shown again — leave this blank to keep it, or paste a new one to replace it.",
                  "foundhint-local-seo",
                )
              : __(
                  "Stored on your site and never shown again once saved.",
                  "foundhint-local-seo",
                )}
          </span>
        </div>
      </div>

      <div className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-2">
        <button
          type="submit"
          disabled={savingCredentials}
          className={primaryAction}
        >
          {savingCredentials
            ? __("Saving…", "foundhint-local-seo")
            : __("Save Client", "foundhint-local-seo")}
        </button>
        <a
          href={GOOGLE_CONSOLE_URL}
          target="_blank"
          rel="noreferrer noopener"
          className={cn(dialogButton, "fhint:text-foreground!")}
        >
          <ExternalLinkIcon aria-hidden="true" className="fhint:size-3.5" />
          {__("Open Google Cloud Credentials", "foundhint-local-seo")}
          <span className="fhint:sr-only">
            {__("(opens in a new tab)", "foundhint-local-seo")}
          </span>
        </a>
      </div>
    </form>
  );
}

export default ClientForm;
