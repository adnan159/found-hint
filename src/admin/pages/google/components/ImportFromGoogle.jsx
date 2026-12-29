import { __, _n, sprintf } from "@wordpress/i18n";
import { DownloadIcon } from "lucide-react";
import { cn } from "cn";
import NoticeBar from "@/components/NoticeBar";
import Panel from "@/components/Panel";
import RequestError from "@/components/RequestError";
import { primaryAction } from "@/lib/panelStyles";
import { help } from "@/pages/profile/styles";
import useGoogleImport from "../hooks/useGoogleImport";
import CardNote from "./CardNote";
import ImportPicker from "./ImportPicker";
import ImportTable from "./ImportTable";

/**
 * Bringing the connected Google profile into FoundHint.
 *
 * **Nothing is written until it is chosen.** Reading Google and importing are
 * two separate presses, with everything shown side by side in between,
 * because an import that silently replaced a phone number somebody had
 * corrected here would be worse than no import at all.
 *
 * What is ticked follows one rule, stated on screen: fields FoundHint has
 * nothing for are ticked, fields that already hold something are left for
 * the operator. FoundHint cannot know which of two different values is the
 * out-of-date one.
 */
export function ImportFromGoogle({ overview, isConnected }) {
  const profiles = overview.google_locations ?? [];
  const view = useGoogleImport(profiles);
  const { data, selected, importing } = view;
  const error = view.readError ?? view.importError;

  return (
    <Panel
      id="google-import"
      icon={DownloadIcon}
      title={__("Import from Google", "foundhint-local-seo")}
      description={__(
        "Fill in your FoundHint details from a Google profile.",
        "foundhint-local-seo",
      )}
      bodyClassName="fhint:block fhint:p-0"
    >
      {!isConnected ? (
        <CardNote>
          {__("Connect a Google account first.", "foundhint-local-seo")}
        </CardNote>
      ) : (
        <>
          {error ? (
            <div className="fhint:px-5 fhint:pt-5">
              <RequestError
                error={error}
                title={
                  view.readError
                    ? __("Google could not be read", "foundhint-local-seo")
                    : undefined
                }
              />
            </div>
          ) : null}

          <ImportPicker view={view} profiles={profiles} />

          {data ? (
            <>
              <div className="fhint:grid fhint:gap-3 fhint:border-b fhint:border-b-border fhint:px-5 fhint:pb-5">
                {data.creates_business ? (
                  <NoticeBar>
                    {__(
                      "This site has no business details yet, so importing will create them from this profile.",
                      "foundhint-local-seo",
                    )}
                  </NoticeBar>
                ) : null}
                {data.creates_location ? (
                  <NoticeBar>
                    {__(
                      "Importing will create a location from this profile's address and link the two, so a later import updates it rather than adding another.",
                      "foundhint-local-seo",
                    )}
                  </NoticeBar>
                ) : null}
                <p className={cn(help, "fhint:m-0")}>
                  {__(
                    "Fields you have not filled in are ticked. Fields you already hold are left for you to decide, because FoundHint cannot know which value is the newer one.",
                    "foundhint-local-seo",
                  )}
                </p>
              </div>

              <ImportTable
                fields={view.fields}
                chosen={view.chosen}
                onChoose={view.choose}
              />

              <div className="fhint:flex fhint:flex-wrap fhint:items-center fhint:justify-between fhint:gap-3 fhint:border-t fhint:border-t-border fhint:px-5.5 fhint:py-3.5">
                <span className={help}>
                  {__(
                    "Imported values are saved as your own details and can be edited afterwards.",
                    "foundhint-local-seo",
                  )}
                </span>
                <button
                  type="button"
                  onClick={view.onImport}
                  disabled={importing || !selected.length}
                  className={primaryAction}
                >
                  {importing
                    ? __("Importing…", "foundhint-local-seo")
                    : !selected.length
                      ? __("Choose What to Import", "foundhint-local-seo")
                      : sprintf(
                          /* translators: %d: how many fields are ticked. */
                          _n(
                            "Import %d Field",
                            "Import %d Fields",
                            selected.length,
                            "foundhint-local-seo",
                          ),
                          selected.length,
                        )}
                </button>
              </div>
            </>
          ) : null}
        </>
      )}
    </Panel>
  );
}

export default ImportFromGoogle;
