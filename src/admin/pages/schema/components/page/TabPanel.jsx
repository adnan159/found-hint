import { LOCKED_COPY } from "../../lib/lockedCopy";
import { SAMPLE_SCHEMA } from "../../lib/sample";
import { lockedBusinessState } from "../../lib/schema";
import BusinessTab from "../business/BusinessTab";
import MainBusinessPicker from "../business/MainBusinessPicker";
import ComingSoonTab from "./ComingSoonTab";
import SampleRows from "./SampleRows";
import OffPanel from "./OffPanel";
import OnBar from "./OnBar";
import LocationTab from "../locations/LocationTab";
import ServiceTab from "../services/ServiceTab";
import { TABS } from "./TabBar";
import SchemaSkeleton from "../shared/SchemaSkeleton";
import OutputSettings from "../settings/OutputSettings";
import SettingsTab from "../settings/SettingsTab";
import WebsiteTab from "../website/WebsiteTab";

/**
 * The open tab: its form under a bar that turns it off, or — switched off — only the off panel, with the
 * button that turns it back on. Its saved details are kept either way.
 *
 * Live when Premium serves the tab; without Premium, read-only and filled
 * with a sample business.
 *
 * @param {Object}   props
 * @param {string}   props.tab           The open tab.
 * @param {Object}   props.plan          `{ business, locations, services,
 *                                       live }`: what Pro serves.
 * @param {Object}   props.business      Premium's LocalBusiness tab.
 * @param {Object}   props.organization  Premium's Organization tab.
 * @param {Object}   props.enabled       Each tab's switch.
 * @param {boolean}  props.switching     A switch is being saved.
 * @param {Function} props.onToggle      `(key, on)`: switch a tab.
 * @param {Object}   props.branches      From `useLocationBranches`.
 * @param {number}   props.locationId    The location chosen in the bar.
 * @param {string}   props.branchName    Its name, when it is a branch.
 * @param {Object}   props.unsaved       From `useUnsavedGuard`.
 */
export function TabPanel(props) {
  if (props.enabled?.[props.tab] === false) {
    return (
      <OffPanel
        tab={props.tab}
        locked={!props.plan.business}
        busy={props.switching}
        onTurnOn={() => props.onToggle?.(props.tab, true)}
        headOffice={props.business?.main?.visit === "no"}
        onOpenTab={props.onOpenTab}
      />
    );
  }

  return (
    <>
      {props.enabled?.[props.tab] ? (
        <OnBar
          tab={props.tab}
          busy={props.switching}
          onTurnOff={() => props.onToggle?.(props.tab, false)}
        />
      ) : null}
      <TabContent {...props} />
    </>
  );
}

function TabContent({
  tab,
  plan,
  business,
  organization,
  branches,
  onAllLocations,
  onOpenMain,
  syncedAt,
  locationId,
  branchName,
  unsaved,
}) {
  const editing = {
    live: plan.live,
    onDirtyChange: unsaved.onDirtyChange,
    saveRef: unsaved.saveRef,
  };

  if (tab === "organization" || tab === "localbusiness") {
    const state = plan.business
      ? tab === "organization"
        ? organization
        : business
      : lockedBusinessState(SAMPLE_SCHEMA);

    // With several Google profiles, the main business is chosen first.
    if (tab === "localbusiness" && plan.business && state?.main?.ask) {
      return <MainBusinessPicker main={state.main} locked={false} />;
    }

    return state ? (
      <BusinessTab
        key={tab}
        kind={tab}
        state={state}
        locked={!plan.business}
        {...editing}
      />
    ) : (
      <SchemaSkeleton />
    );
  }

  if (tab === "locations" && (plan.locations || !plan.business)) {
    return (
      <LocationTab
        branches={branches.branches}
        branchId={branches.branchId}
        onBranch={branches.pickBranch}
        onAllLocations={onAllLocations}
        onOpenMain={onOpenMain}
        syncedAt={syncedAt}
        state={branches.state}
        loading={branches.loading}
        locked={!plan.locations}
        {...editing}
      />
    );
  }

  if (tab === "services" && (plan.services || !plan.business)) {
    return (
      <ServiceTab
        list={locationId}
        branchName={branchName}
        locked={!plan.services}
        guard={unsaved.guard}
        {...editing}
      />
    );
  }

  if (tab === "website" && plan.website) {
    return <WebsiteTab {...editing} />;
  }

  if (tab === "settings" && plan.business) {
    return (
      <div className="fhint:grid fhint:min-w-0 fhint:grid-cols-[minmax(0,1fr)] fhint:gap-4">
        {plan.settings ? <OutputSettings /> : null}
        <SettingsTab />
      </div>
    );
  }

  // Without Premium only the shape of a form shows.
  return !plan.business ? (
    <SampleRows />
  ) : (
    <ComingSoonTab
      title={TABS.find(([key]) => key === tab)[1]()}
      body={LOCKED_COPY[tab]?.()}
    />
  );
}

export default TabPanel;
