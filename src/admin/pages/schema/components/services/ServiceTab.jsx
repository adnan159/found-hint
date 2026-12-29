import { useEffect, useState } from "react";
import { cn } from "cn";
import {
  useGetBlankServiceSchemaQuery,
  useGetServiceSchemaQuery,
  useGetServiceSchemasQuery,
} from "@/store/api/schemaManagerApi";
import { SAMPLE_SCHEMA } from "../../lib/sample";
import { lockedState } from "../../lib/lockedService";
import { lockedServices } from "../../lib/schema";
import SchemaSkeleton from "../shared/SchemaSkeleton";
import ServiceEditor from "./editor/ServiceEditor";
import ServiceList from "./list/ServiceList";

/**
 * 03 Service schema (doc §7): the list, and the editor for the service
 * picked in it. The list is the one the top bar's location keeps — the
 * business's own for the main location, a branch's own for a branch.
 *
 * `guard(run)` runs `run` now, or once unsaved changes are saved or
 * discarded.
 */
export function ServiceTab({
  list,
  branchName,
  locked,
  live,
  guard,
  onDirtyChange,
  saveRef,
}) {
  const [selected, setSelected] = useState(null);
  // Set when the user opens a service from the list, so the editor comes
  // into view; a first load leaves the page where it is.
  const [reveal, setReveal] = useState(false);
  // A service just added is shown before the refreshed list includes it.
  const [added, setAdded] = useState(null);
  const open = (id) => {
    setSelected(id);
    setReveal(true);
  };
  const { data: index, isLoading } = useGetServiceSchemasQuery(list, {
    skip: locked,
  });
  const services = locked
    ? lockedServices(SAMPLE_SCHEMA)
    : (index?.services ?? []);
  const current =
    selected === "new"
      ? "new"
      : (added !== null && selected === added) ||
          services.some((service) => service.id === selected)
        ? selected
        : (services[0]?.id ?? null);

  // Another list starts from its first service.
  useEffect(() => {
    setSelected(null);
    setReveal(false);
  }, [list]);

  const { data: state } = useGetServiceSchemaQuery(current, {
    skip: locked || !current || current === "new",
  });
  const { data: blank } = useGetBlankServiceSchemaQuery(list, {
    skip: locked || current !== "new",
  });

  const editorState = locked
    ? services.find((service) => service.id === current)
      ? lockedState(services.find((service) => service.id === current))
      : null
    : current === "new"
      ? blank
      : state?.id === current
        ? state
        : null;

  if (!locked && isLoading) {
    return <SchemaSkeleton shape="list" />;
  }

  const listPanel = (
    <ServiceList
      list={list}
      services={services}
      limits={index?.limits}
      branchName={branchName}
      selected={current}
      locked={locked}
      onPick={(id) => id !== current && guard(() => open(id))}
      onAdd={() => guard(() => open("new"))}
    />
  );

  // Design: with a service open, the list sits above its form and the
  // preview runs beside both; on a narrow screen everything stacks.
  return (
    <div className="fhint:@container fhint:min-w-0">
      <div
        className={cn(
          "fhint:grid fhint:min-w-0 fhint:grid-cols-[minmax(0,1fr)] fhint:items-start fhint:gap-4",
          // With a service open: the list, then the editor's cards under
          // it, the preview beside both.
          current &&
            "fhint:@4xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] fhint:2xl:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]",
        )}
      >
        <div className="fhint:min-w-0 fhint:@4xl:col-start-1">{listPanel}</div>

        {editorState ? (
          <ServiceEditor
            key={`${list}-${current}`}
            list={list}
            state={editorState}
            isNew={current === "new"}
            locked={locked}
            live={live}
            onDirtyChange={onDirtyChange}
            saveRef={saveRef}
            onSaved={(id) => {
              if (id && id !== current) {
                setAdded(id);
                setSelected(id);
              }
            }}
            onRemoved={() => setSelected(null)}
            reveal={reveal}
          />
        ) : current ? (
          <div className="fhint:min-w-0 fhint:@4xl:col-start-1">
            <SchemaSkeleton shape="fields" />
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default ServiceTab;
