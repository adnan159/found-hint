import { useEffect, useRef, useState } from "react";
import { usePreviewSchemaMutation } from "@/store/api/schemaManagerApi";

const DELAY = 400;

/**
 * The JSON-LD preview, built by the server: from the saved settings, or from
 * the unsaved draft while there is one. Rebuilt 400 ms after the last change,
 * and again whenever the saved state comes back.
 *
 * A draft the server refuses keeps the last good preview on screen.
 *
 * @param {Object}  options
 * @param {string}  options.entity `business`, `location` or `service`.
 * @param {number}  [options.id]   The location or service.
 * @param {number}  [options.list] The service list (location) in view.
 * @param {Object}  options.draft  Unsaved changes.
 * @param {boolean} options.dirty  Whether there are any.
 * @param {Object}  options.state  The saved state; a new one rebuilds.
 * @param {boolean} options.skip   Build nothing (locked, nothing chosen).
 * @return {{document: ?Object, result: ?Object, loading: boolean,
 *           clear: Function}} `result` is the whole response (a
 *           service's resolved page and warnings ride along).
 */
export default function useSchemaPreview({
  entity,
  id,
  list,
  draft,
  dirty,
  state,
  skip,
}) {
  const [preview] = usePreviewSchemaMutation();
  const [built, setBuilt] = useState(null);
  // Counts the wait as well as the request, and starts true: before the
  // first build there is no telling whether anything prints.
  const [building, setBuilding] = useState(!skip);
  const run = useRef(0);

  useEffect(() => {
    if (skip) {
      return undefined;
    }

    // A build that a newer change has overtaken is dropped when it lands.
    run.current += 1;
    const current = run.current;

    setBuilding(true);

    const timer = window.setTimeout(async () => {
      let result = null;

      try {
        result = await preview({
          entity,
          ...(id === undefined ? {} : { id }),
          ...(list === undefined ? {} : { list }),
          draft: dirty ? draft : {},
        }).unwrap();
      } catch {
        // Keep the last good preview.
      }

      if (current !== run.current) {
        return;
      }

      if (result) {
        setBuilt(result);
      }

      setBuilding(false);
    }, DELAY);

    return () => {
      window.clearTimeout(timer);
      run.current += 1;
    };
  }, [entity, id, list, draft, dirty, state, skip, preview]);

  return {
    document: built?.document ?? null,
    result: built,
    loading: building && !skip,
    clear: () => setBuilt(null),
  };
}
