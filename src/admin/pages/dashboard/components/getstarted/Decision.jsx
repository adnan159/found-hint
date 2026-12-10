import { __ } from "@wordpress/i18n";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import { GOOGLE_CREATE_URL } from "../../lib/getStarted";
import OptionCard from "./OptionCard";

/**
 * The decision step: connect Google and import, or enter the details by
 * hand. Google is never required — option B works fully without it.
 *
 * @param {Object}   props
 * @param {Function} props.onConnect    Start the Google sign-in.
 * @param {boolean}  props.isConnecting A sign-in is starting.
 * @param {Object}   props.headingRef   Focused when the step changes.
 */
export function Decision({ onConnect, isConnecting, headingRef }) {
  return (
    <div>
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="fhint:m-0 fhint:mb-2 fhint:font-heading fhint:text-[30px] fhint:font-extrabold fhint:tracking-[-0.02em] fhint:outline-none"
      >
        {__(
          "Do you already have a Google Business Profile?",
          "foundhint-local-seo",
        )}
      </h1>
      <p className="fhint:mb-6 fhint:max-w-[62ch] fhint:text-[15px] fhint:text-muted-strong">
        {__(
          "A Google Business Profile is the business listing that shows up on Google Search and Google Maps — with your hours, phone number and reviews. If you are not sure, choose No and we will help you prepare one.",
          "foundhint-local-seo",
        )}
      </p>

      <div className="fhint:grid fhint:gap-4.5 fhint:[grid-template-columns:repeat(auto-fit,minmax(300px,1fr))]">
        <OptionCard
          accent="fhint:border-t-primary"
          label={__("Option A", "foundhint-local-seo")}
          title={__(
            "Yes, I have a Google Business Profile",
            "foundhint-local-seo",
          )}
          body={__(
            "Connect it and we will bring your business name, address, hours and services into FoundHint so you do not have to type them twice.",
            "foundhint-local-seo",
          )}
          points={[
            __("Import your existing details", "foundhint-local-seo"),
            __("Compare Google with your website", "foundhint-local-seo"),
            __("Keep both in step from here on", "foundhint-local-seo"),
          ]}
          action={
            <GoogleSignInButton
              onClick={onConnect}
              disabled={isConnecting}
              isBusy={isConnecting}
            />
          }
        />

        <OptionCard
          accent="fhint:border-t-foreground"
          label={__("Option B", "foundhint-local-seo")}
          title={__("No, I don't have one", "foundhint-local-seo")}
          body={__(
            "Enter your business details here instead. FoundHint builds your schema and audit from them, and you can connect a Google Business Profile any time later.",
            "foundhint-local-seo",
          )}
          points={[
            __("Name, address, hours and services", "foundhint-local-seo"),
            __("Schema and audit work straight away", "foundhint-local-seo"),
            __("Connect Google whenever you like", "foundhint-local-seo"),
          ]}
          action={
            <div className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-3">
              <Button
                className="fhint:h-auto fhint:px-4.5 fhint:py-3 fhint:text-sm fhint:font-extrabold"
                render={<Link to="/setup" />}
              >
                {__("Enter details by hand", "foundhint-local-seo")}
              </Button>
              {/* Google's own page, in a new tab: this leaves FoundHint, and
                  losing the admin screen mid-setup would be worse than a
                  second tab. */}
              <Button
                variant="outline"
                className="fhint:h-auto fhint:border-foreground fhint:px-4.5 fhint:py-3 fhint:text-sm fhint:font-extrabold fhint:text-foreground!"
                render={
                  <a
                    href={GOOGLE_CREATE_URL}
                    target="_blank"
                    rel="noreferrer noopener"
                  />
                }
              >
                {__("Create one on Google", "foundhint-local-seo")}
              </Button>
            </div>
          }
        />
      </div>
    </div>
  );
}

export default Decision;
