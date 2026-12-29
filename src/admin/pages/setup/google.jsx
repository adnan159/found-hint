import { useEffect, useRef } from "react";
import { __ } from "@wordpress/i18n";
import ActionButton from "@/components/ActionButton";
import CardSkeleton from "@/components/CardSkeleton";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import RequestError from "@/components/RequestError";
import { Spinner } from "@/components/ui/spinner";
import useGoogleConnect from "@/hooks/useGoogleConnect";
import { errorText } from "@/pages/profile/styles";
import SetupFrame from "./components/SetupFrame";
import StepCard from "./components/StepCard";
import ImportBody from "./components/import/ImportBody";
import useGuidedImport from "./hooks/useGuidedImport";

const TITLES = {
  idle: () => __("Bring your details in from Google", "foundhint-local-seo"),
  running: () => __("Importing your details", "foundhint-local-seo"),
  stopped: () => __("Importing your details", "foundhint-local-seo"),
  finished: () => __("Import finished", "foundhint-local-seo"),
};

/**
 * The guided import: where a first Google sign-in lands.
 *
 * Somebody who has just pressed "Continue with Google" did it to get their
 * details across, so this is the next thing they see — not a menu to go and
 * find it under. It reads which listings the account manages, asks which one
 * when there is more than one, and then imports in six steps, **one request
 * each**, ticking them off as they land.
 *
 * Nothing is imported until "Import from Google" is pressed, and "I'll do
 * this later" leaves without importing anything. Either way the next stop is
 * the Business Profile.
 */
export default function SetupGooglePage() {
  const headingRef = useRef(null);
  const { connect, isConnecting, connected, isLoading, error } =
    useGoogleConnect();
  const guide = useGuidedImport(connected);
  const { phase, listings } = guide;
  const started = phase !== "idle";

  // The heading names what is happening; move focus to it when that changes
  // so the change is announced. Without the browser's own scroll, then to
  // the top, or the heading ends up under the admin bar.
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [phase, isLoading]);

  let title = TITLES[phase]();
  let intro = __(
    "We are copying your details from Google into FoundHint. Nothing on Google changes.",
    "foundhint-local-seo",
  );
  let body;

  if (!connected) {
    title = __("Connect Google first", "foundhint-local-seo");
    intro = __(
      "Sign in with the Google account that manages your Business Profile and your details can be brought across.",
      "foundhint-local-seo",
    );
    body = (
      <>
        <RequestError
          error={error}
          title={__("Could not start the sign-in", "foundhint-local-seo")}
        />
        <div>
          <GoogleSignInButton
            onClick={connect}
            disabled={isConnecting}
            isBusy={isConnecting}
          />
        </div>
      </>
    );
  } else if (!started && guide.reading) {
    body = (
      <p
        aria-live="polite"
        className="fhint:m-0 fhint:flex fhint:items-center fhint:gap-2 fhint:text-sm"
      >
        <Spinner />
        {__("Reading your Google Business Profiles…", "foundhint-local-seo")}
      </p>
    );
  } else if (!started && (guide.readError || !listings.length)) {
    body = (
      <>
        {guide.readError ? (
          <RequestError
            error={guide.readError}
            title={__("Google could not be read", "foundhint-local-seo")}
          />
        ) : (
          <p role="alert" className={`${errorText} fhint:m-0`}>
            {__(
              "Google returned no Business Profiles for this account. Check you signed in with the account that manages your listing.",
              "foundhint-local-seo",
            )}
          </p>
        )}
        <div className="fhint:flex fhint:flex-wrap fhint:gap-2.5">
          <ActionButton onClick={guide.read}>
            {__("Try Again", "foundhint-local-seo")}
          </ActionButton>
          <ActionButton variant="outline" onClick={guide.later}>
            {__("Enter My Details Myself", "foundhint-local-seo")}
          </ActionButton>
        </div>
      </>
    );
  } else {
    body = <ImportBody guide={guide} />;
  }

  return (
    <SetupFrame
      note={__("Connecting Google", "foundhint-local-seo")}
      onLeave={guide.later}
      busy={phase === "running"}
    >
      {isLoading ? (
        <CardSkeleton cards={[5]} />
      ) : (
        <StepCard ref={headingRef} title={title} intro={intro}>
          <div className="fhint:grid fhint:justify-items-stretch fhint:gap-5">
            {body}
          </div>
        </StepCard>
      )}
    </SetupFrame>
  );
}
