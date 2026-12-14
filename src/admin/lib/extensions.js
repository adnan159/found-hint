import { useSyncExternalStore } from "react";
import modules from "virtual:fhint-shared-modules";

/**
 * Screens and panels other plugins add to this app.
 *
 * Another plugin's script, loaded after this one, calls
 * `window.FHINTApp.register( name, Component )`; the place that offers
 * `name` draws it with `useExtension( name )`. `modules` carries what such a
 * component must share with the app rather than bring its own copy of — the
 * store, the router, notices (vite/shared-modules.js).
 *
 * Offered today: `schema` (the Schema screen) and `profile.social` (under
 * the Business profile's links; props `sameAs`, `saved`).
 */
const components = new Map();
const listeners = new Set();

// Named in the page's data by whoever will register them, so a place can
// wait for a script that has not run yet. After `load` nothing is coming.
const promised = new Set(window.FHINT?.extensions ?? []);

function changed() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener) {
  listeners.add(listener);

  return () => listeners.delete(listener);
}

export function registerExtension(name, component) {
  components.set(name, component);
  changed();
}

/** Put the registration API on the page. Called once, before the app draws. */
export function openExtensions() {
  window.FHINTApp = { register: registerExtension, modules };

  window.addEventListener(
    "load",
    () => {
      promised.clear();
      changed();
    },
    { once: true },
  );
}

/**
 * @param {string} name
 * @return {[Function|null, boolean]} The component registered for it, and
 *                                    whether one is still on its way.
 */
export function useExtension(name) {
  const component = useSyncExternalStore(
    subscribe,
    () => components.get(name) ?? null,
  );
  const waiting = useSyncExternalStore(subscribe, () => promised.has(name));

  return [component, !component && waiting];
}
