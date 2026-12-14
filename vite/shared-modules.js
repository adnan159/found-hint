import path from "path";

/**
 * Modules the admin app shares with a bundle built separately from it.
 *
 * A second bundle on the same page brings its own copy of what it imports.
 * That is fine for a button, but not for anything that holds state: a second
 * copy of the store, the router or the toast queue would not be the one on
 * screen. The modules listed here are handed over instead, on
 * `window.FHINTApp.modules` (src/admin/lib/extensions.js).
 *
 * One list, read by both builds, so the two sides cannot disagree. Add a
 * name when an outside screen needs it, then raise
 * `FHINT\Admin\Enqueue::APP_API`; never remove one that has been released.
 */
export const SHARED_MODULES = {
  "react-redux": ["useDispatch"],
  "react-router": ["useSearchParams"],
  sonner: ["toast"],
  "@/context/SelectedLocation": ["useLocationSelection"],
  "@/lib/media": ["chooseImages", "hasMediaLibrary", "isMediaOpen"],
  "@/store/api/baseApi": ["baseApi"],
  "@/store/api/locationsApi": ["useGetLocationsQuery"],
  "@/store/api/profileApi": ["useRefreshFromGoogleMutation"],
};

const PROVIDED = "virtual:fhint-shared-modules";
const ADMIN_DIR = path.resolve(import.meta.dirname, "../src/admin");

/**
 * The app's side: `virtual:fhint-shared-modules` is every shared module, as
 * `{ [module]: { [name]: value } }`.
 *
 * @return {import('vite').Plugin}
 */
export function provideSharedModules() {
  return {
    name: "fhint:provide-shared-modules",
    resolveId: (id) => (id === PROVIDED ? `\0${PROVIDED}` : null),
    load(id) {
      if (id !== `\0${PROVIDED}`) {
        return null;
      }

      const entries = Object.entries(SHARED_MODULES);
      const imports = entries.map(
        ([module, names], i) =>
          `import { ${names.map((name) => `${name} as m${i}_${name}`).join(", ")} } from ${JSON.stringify(module)};`,
      );
      const values = entries.map(
        ([module, names], i) =>
          `${JSON.stringify(module)}: { ${names.map((name) => `${name}: m${i}_${name}`).join(", ")} }`,
      );

      return `${imports.join("\n")}\nexport default { ${values.join(", ")} };\n`;
    },
  };
}

/**
 * The other bundle's side: an import of a shared module reads the app's
 * copy. Importing a name that is not shared fails the build.
 *
 * @return {import('vite').Plugin}
 */
export function useSharedModules() {
  const prefix = "\0fhint-shared:";

  return {
    name: "fhint:use-shared-modules",
    enforce: "pre",
    resolveId(source, importer) {
      if (SHARED_MODULES[source]) {
        return prefix + source;
      }

      // Vite's alias has already made `@/store/api/baseApi` a full path, and
      // `./baseApi` inside src/admin is the same module.
      if (path.isAbsolute(source) || (importer && source.startsWith("."))) {
        const file = path.resolve(path.dirname(importer ?? source), source);
        const relative = path.relative(ADMIN_DIR, file).replace(/\\/g, "/");
        const alias = `@/${relative.replace(/\.jsx?$/, "")}`;

        if (SHARED_MODULES[alias]) {
          return prefix + alias;
        }
      }

      return null;
    },
    load(id) {
      if (!id.startsWith(prefix)) {
        return null;
      }

      const module = id.slice(prefix.length);
      const names = SHARED_MODULES[module];

      return (
        `const shared = window.FHINTApp.modules[${JSON.stringify(module)}];\n` +
        names.map((name) => `export const ${name} = shared.${name};`).join("\n")
      );
    },
  };
}
