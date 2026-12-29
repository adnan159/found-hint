import { __ } from "@wordpress/i18n";
import CardSkeleton from "@/components/CardSkeleton";
import LoadError from "@/components/LoadError";
import RequestError from "@/components/RequestError";
import ScreenTitleBar from "@/components/ScreenTitleBar";
import useSelectedLocation from "@/hooks/useSelectedLocation";
import DataCard from "./components/DataCard";
import LogCard from "./components/LogCard";
import SaveRow from "@/components/SaveRow";
import SystemCard from "./components/SystemCard";
import useSettings from "./hooks/useSettings";

/**
 * How FoundHint behaves on this site. The form is only drawn once the saved
 * settings are read: defaults shown in their place could be saved over them.
 */
export default function SettingsPage() {
  const settings = useSettings();
  const { ready } = useSelectedLocation();

  return (
    <>
      <ScreenTitleBar
        title={__("Settings", "foundhint-local-seo")}
        hint={__("How FoundHint behaves on this site.", "foundhint-local-seo")}
        ready={ready}
      />

      {settings.ready ? (
        <div className="fhint:grid fhint:grid-cols-[minmax(0,1fr)] fhint:gap-5">
          <form
            noValidate
            onSubmit={settings.onSave}
            className="fhint:m-0 fhint:grid fhint:grid-cols-[minmax(0,1fr)] fhint:gap-5"
          >
            <DataCard settings={settings} />
            <LogCard settings={settings} />
            <RequestError error={settings.saveError} />
            <SaveRow
              dirty={settings.dirty}
              saving={settings.saving}
              label={__("Save Settings", "foundhint-local-seo")}
            />
          </form>
          <SystemCard system={settings.system} />
        </div>
      ) : settings.error ? (
        <LoadError
          error={settings.error}
          title={__("Your settings could not be loaded", "foundhint-local-seo")}
          onRetry={settings.refetch}
        />
      ) : (
        <CardSkeleton cards={[1, 2, 3]} />
      )}
    </>
  );
}
