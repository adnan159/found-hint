import { useEffect, useRef, useState } from "react";
import { __ } from "@wordpress/i18n";
import RequestError from "@/components/RequestError";
import useGoogleConnect from "@/hooks/useGoogleConnect";
import Decision from "./getstarted/Decision";
import Welcome from "./getstarted/Welcome";

/**
 * The first-run introduction, on the dashboard.
 *
 * **On a fresh site this is the whole dashboard**, not a banner above it:
 * there is no score to read and nothing to summarise, so a screen of empty
 * cards would only bury the one thing worth doing. It offers two ways in —
 * connect Google and import, or enter the details by hand in guided setup —
 * and gives way to the dashboard as soon as either has saved a business
 * (`useGetStartedState`). Google is never required.
 *
 * Because it is the page, its heading is the page's `h1` and takes focus
 * when the step changes, the same contract `ScreenTitleBar` keeps elsewhere:
 * in a hash-routed app the browser moves focus for nobody.
 */
export function GetStarted() {
  const { connect, isConnecting, error } = useGoogleConnect();

  const [step, setStep] = useState("welcome");
  const headingRef = useRef(null);

  // Focus follows the step, because this is the page: without it a keyboard
  // or screen-reader user presses "Get started" and is left where they were,
  // with the question they are being asked somewhere above them.
  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  return (
    <section aria-label={__("Getting started", "foundhint-local-seo")}>
      <RequestError
        error={error}
        title={__("Could not start the Google sign-in", "foundhint-local-seo")}
      />

      {step === "welcome" ? (
        <Welcome onStart={() => setStep("decision")} headingRef={headingRef} />
      ) : (
        <Decision
          onConnect={connect}
          isConnecting={isConnecting}
          headingRef={headingRef}
        />
      )}
    </section>
  );
}

export default GetStarted;
