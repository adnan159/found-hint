import { v4wp } from "@kucrut/vite-for-wp";
import { wp_scripts } from "@kucrut/vite-for-wp/plugins";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import fs from "fs";
import path from "path";
import { classPrefix } from "./vite/class-prefix.js";
import { forwardRefs } from "./vite/forward-refs.js";
import { useSharedModules } from "./vite/shared-modules.js";
import { wpRequire } from "./vite/wp-require.js";

/**
 * FoundHint Premium's screens (src/premium). Built into the add-on, never
 * into this plugin: neither the source nor the bundle is in a release of
 * the free plugin (package.json "buildExclude").
 */
const addon = path.resolve(
  import.meta.dirname,
  process.env.FHINT_PREMIUM_DIR ?? "../found-hint-premium",
);

if (!fs.existsSync(path.join(addon, "found-hint-premium.php"))) {
  throw new Error(
    `FoundHint Premium is not at ${addon}. Set FHINT_PREMIUM_DIR to its folder.`,
  );
}

export default {
  plugins: [
    useSharedModules(),
    tailwindcss(),
    v4wp({
      input: "src/premium/main.jsx",
      outDir: path.join(addon, "assets/build/app"),
    }),
    wp_scripts({ extraScripts: { "react-dom/client": "ReactDOM" } }),
    wpRequire(),
    forwardRefs(),
    react(),
    classPrefix("fhintp"),
  ],
  build: {
    sourcemap: false,
    emptyOutDir: true,
    chunkSizeWarningLimit: 2024,
  },
  resolve: {
    alias: {
      "@premium": path.resolve(import.meta.dirname, "./src/premium"),
      "@": path.resolve(import.meta.dirname, "./src/admin"),
    },
  },
};
