import { useState } from "react";
import { __ } from "@wordpress/i18n";
import { noop } from "@/lib/noop";
import SoonTag from "@/components/SoonTag";
import useSelectedLocation from "@/hooks/useSelectedLocation";
import useLocationBranches from "../../hooks/useLocationBranches";
import { TABS } from "../../lib/tabs";
import { muted, panelTitle } from "../styles";
import LockedTab from "./LockedTab";
import TabBar from "./TabBar";
import TabPanel from "./TabPanel";

// Nothing is served here without FoundHint Premium.
const PLAN = {};
const UNSAVED = { onDirtyChange: noop, saveRef: null, guard: noop };

/**
 * The Schema Manager without FoundHint Premium: its tabs, each marked
 * Premium, over the open tab's screen blurred behind a card that links to
 * Premium. Nothing in it can be edited, and nothing is asked of Premium.
 */
export function LockedManager() {
  const [tab, setTab] = useState("localbusiness");
  const { locationId, choose } = useSelectedLocation();
  const branches = useLocationBranches({
    pro: false,
    open: tab === "locations",
    locationId,
    choose,
  });

  return (
    <section
      aria-labelledby="fhint-schema-manager"
      className="fhint:grid fhint:min-w-0 fhint:grid-cols-[minmax(0,1fr)] fhint:gap-4"
    >
      <div className="fhint:grid fhint:gap-1">
        <h2
          id="fhint-schema-manager"
          className={`${panelTitle} fhint:flex fhint:items-center fhint:gap-2`}
        >
          {__("Schema Manager", "foundhint-local-seo")}
          <SoonTag kind="pro" />
        </h2>
        <p className={`${muted} fhint:m-0`}>
          {__(
            "Edit what is published, describe each location and service, and choose where each prints.",
            "foundhint-local-seo",
          )}
        </p>
      </div>

      <TabBar
        current={tab}
        summaries={Object.fromEntries(
          TABS.map(([key]) => [key, __("Premium", "foundhint-local-seo")]),
        )}
        locked
        onPick={setTab}
      />

      <LockedTab tab={tab}>
        <TabPanel
          tab={tab}
          plan={PLAN}
          branches={branches}
          locationId={locationId}
          unsaved={UNSAVED}
        />
      </LockedTab>
    </section>
  );
}

export default LockedManager;
