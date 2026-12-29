import { __ } from "@wordpress/i18n";
import ActionButton from "@/components/ActionButton";
import { errorText } from "@/pages/profile/styles";
import ImportProgress from "./ImportProgress";
import ListingPicker from "./ListingPicker";

/** Choosing a listing, then watching its details come across. */
export function ImportBody({ guide }) {
  const { phase, listings } = guide;
  const started = phase !== "idle";

  return (
    <>
      {started ? null : (
        <ListingPicker
          listings={listings}
          selected={guide.selected}
          onChoose={guide.choose}
        />
      )}
      <ImportProgress
        steps={guide.steps}
        progress={guide.progress}
        started={started}
      />
      <div aria-live="polite" className="fhint:empty:hidden">
        {guide.failure ? (
          <p role="alert" className={`${errorText} fhint:m-0`}>
            {guide.failure}
          </p>
        ) : null}
      </div>
      <div className="fhint:border-t fhint:border-t-border fhint:pt-5">
        {phase === "finished" ? (
          <ActionButton onClick={guide.finish}>
            {__("Review Imported Details", "foundhint-local-seo")}
          </ActionButton>
        ) : (
          <ActionButton
            onClick={guide.run}
            disabled={phase === "running" || !guide.selected}
          >
            {phase === "running"
              ? __("Importing…", "foundhint-local-seo")
              : phase === "stopped"
                ? __("Try Again", "foundhint-local-seo")
                : __("Import from Google", "foundhint-local-seo")}
          </ActionButton>
        )}
      </div>
    </>
  );
}

export default ImportBody;
