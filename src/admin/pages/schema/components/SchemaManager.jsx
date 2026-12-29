import RequestError from "@/components/RequestError";
import useSelectedLocation from "@/hooks/useSelectedLocation";
import { hasPro } from "@/lib/pro";
import {
  useGetBusinessSchemaQuery,
  useGetSchemaStateQuery,
} from "@/store/api/schemaManagerApi";
import SchemaSkeleton from "./shared/SchemaSkeleton";
import SettingsTab from "./settings/SettingsTab";
import ConnectGoogleNotice from "./page/ConnectGoogleNotice";
import SchemaHeader from "./page/SchemaHeader";
import TabBar from "./page/TabBar";
import TabPanel from "./page/TabPanel";
import UnsavedDialog from "./page/UnsavedDialog";
import useLocationBranches from "../hooks/useLocationBranches";
import useSchemaTab from "../hooks/useSchemaTab";
import useTabSwitch from "../hooks/useTabSwitch";
import useUnsavedGuard from "../hooks/useUnsavedGuard";
import { tabSummaries } from "../lib/tabSummaries";

/**
 * The Schema Manager, served by FoundHint Premium.
 *
 * Six tabs: Organization, LocalBusiness, Location, Service, Website
 * structure, Settings — each schema tab turned on or off from inside it. Until
 * Google is connected there is nothing to set up but "Who publishes it".
 *
 * This file wires the page together; the parts live in `hooks/` (open tab,
 * branches, tab switches, unsaved changes), `lib/` and `components/`.
 */
export function SchemaManager() {
  const plan = {
    business: hasPro("schema.business"),
    locations: hasPro("schema.locations"),
    services: hasPro("schema.services"),
    website: hasPro("schema.website"),
    settings: hasPro("schema.settings"),
    live: hasPro("schema.output"),
  };

  // One location for the whole admin: the bar at the top of every page.
  // The Business tab is the main location; the Location tab follows the
  // branch chosen there, and choosing a branch here switches the bar too.
  const { locationId, current, choose } = useSelectedLocation();
  const { tab, go, stay } = useSchemaTab(locationId);
  const unsaved = useUnsavedGuard({ go, choose });
  const branches = useLocationBranches({
    pro: plan.locations,
    open: tab === "locations",
    locationId,
    choose,
  });

  const { data: state, error: stateError } = useGetSchemaStateQuery();
  const { data: business, error: businessError } = useGetBusinessSchemaQuery();

  const { data: organization, error: organizationError } =
    useGetBusinessSchemaQuery("organization", {
      skip: tab !== "organization",
    });

  const { toggle, switching } = useTabSwitch({ tab, guard: unsaved.guard });

  const loading = !state || !business;
  // The error above says why; nothing more is on its way.
  const failed = Boolean(stateError ?? businessError);
  const connectFirst = state && !state.connected;

  return (
    <div className="fhint:grid fhint:min-w-0 fhint:grid-cols-[minmax(0,1fr)] fhint:gap-4">
      <SchemaHeader
        syncedAt={state?.synced_at}
        locationId={tab === "locations" ? branches.branchId : 0}
        actions={!connectFirst}
      />

      <RequestError error={stateError ?? businessError ?? organizationError} />

      {connectFirst ? (
        <>
          <ConnectGoogleNotice />
          <SettingsTab />
        </>
      ) : (
        <>
          <TabBar
            current={tab}
            summaries={tabSummaries({ plan, state, business })}
            dirty={unsaved.dirty}
            enabled={state?.enabled}
            onPick={(key) => (key === tab ? null : unsaved.pickTab(key))}
          />

          {loading ? (
            failed ? null : (
              <SchemaSkeleton
                shape={
                  ["organization", "localbusiness"].includes(tab)
                    ? "form"
                    : "list"
                }
              />
            )
          ) : (
            <TabPanel
              tab={tab}
              plan={plan}
              business={business}
              organization={organization}
              enabled={state?.enabled}
              switching={switching}
              onToggle={toggle}
              branches={branches}
              onAllLocations={() => {
                stay();
                choose(0);
              }}
              onOpenMain={() => go("localbusiness")}
              onOpenTab={go}
              syncedAt={state?.synced_at}
              locationId={locationId}
              branchName={
                locationId ? current?.business_name || current?.name : ""
              }
              unsaved={unsaved}
            />
          )}
        </>
      )}

      <UnsavedDialog
        open={unsaved.asking}
        onStay={unsaved.stay}
        onDiscard={unsaved.discard}
        onSave={unsaved.save}
      />
    </div>
  );
}

export default SchemaManager;
