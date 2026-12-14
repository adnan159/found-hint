/**
 * FoundHint Premium's screens (src/premium) are built into the add-on and
 * never released with this plugin; the two bundles share state and do not
 * share class names.
 *
 * Usage: node tests/Vite/premium-split.mjs
 * Run `npm run build` first to check the built bundle too.
 */
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { classPrefix } from "../../vite/class-prefix.js";
import {
  SHARED_MODULES,
  provideSharedModules,
  useSharedModules,
} from "../../vite/shared-modules.js";

const root = path.resolve(import.meta.dirname, "../..");
const require = createRequire(import.meta.url);
const micromatch = require("micromatch");
const pkg = require("../../package.json");

let passed = 0;
let failed = 0;

function check(ok, label) {
  if (ok) {
    passed++;
  } else {
    failed++;
    console.log(`  FAIL  ${label}`);
  }
}

function files(dir) {
  return fs
    .readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.join(entry.parentPath, entry.name));
}

// 1. The release leaves Premium's source and its build out.
for (const item of ["src/premium", "vite.premium.config.js"]) {
  check(fs.existsSync(path.join(root, item)), `${item} exists`);
  check(micromatch.isMatch(item, pkg.buildExclude), `${item} is excluded`);
}

check(!pkg.scripts.build.includes("premium"), "`npm run build` skips Premium");

// 2. Nothing released reaches into it.
for (const dir of ["src/admin", "src/editor"]) {
  for (const file of files(path.join(root, dir))) {
    if (/\.jsx?$/.test(file)) {
      check(
        !/from\s+["'](@premium|[./]+\/premium)\//.test(
          fs.readFileSync(file, "utf8"),
        ),
        `${path.relative(root, file)} does not import src/premium`,
      );
    }
  }
}

const built = path.join(root, "assets/build/admin/assets");

if (fs.existsSync(built)) {
  for (const file of files(built).filter((name) => name.endsWith(".js"))) {
    const code = fs.readFileSync(file, "utf8");

    for (const marker of [
      "/schema/business",
      "/schema/locations",
      "SchemaManager",
    ]) {
      check(!code.includes(marker), `the built app has no ${marker}`);
    }
  }
}

// 3. Both sides of the shared modules agree, however the import is written.
const provided = provideSharedModules().load("\0virtual:fhint-shared-modules");
const shared = useSharedModules();
const admin = path.join(root, "src/admin");

for (const [module, names] of Object.entries(SHARED_MODULES)) {
  const id = shared.resolveId(module, path.join(root, "src/premium/main.jsx"));
  const code = shared.load(id);

  for (const name of names) {
    check(
      new RegExp(`\\b${name}: m\\d+_${name}\\b`).test(provided),
      `${module}: the app hands over ${name}`,
    );
    check(
      code.includes(`export const ${name} = shared.${name};`),
      `${module}: ${name} is read from the app`,
    );
  }

  if (module.startsWith("@/")) {
    const file = path.join(admin, module.slice(2));
    const sibling = path.join(path.dirname(file), "other.js");

    check(shared.resolveId(file, sibling) === id, `${module}: as a full path`);
    check(
      shared.resolveId(`./${path.basename(file)}`, sibling) === id,
      `${module}: as a relative path`,
    );
  }
}

check(
  shared.resolveId("@/lib/errors", admin) === null,
  "other modules are left alone",
);
check(
  shared.resolveId("./errors", path.join(admin, "lib/media.js")) === null,
  "other relative modules are left alone",
);

// 4. Class names are renamed in scripts and stylesheets alike.
const bundle = {
  js: {
    type: "chunk",
    fileName: "main.js",
    code: 'cn("fhint:flex fhint:md:hidden")',
  },
  css: {
    type: "asset",
    fileName: "main.css",
    source: ".fhint\\:flex{display:flex}.fhint-scroll{}",
  },
};

classPrefix("fhintp").generateBundle.handler({}, bundle);
check(
  bundle.js.code === 'cn("fhintp:flex fhintp:md:hidden")',
  "script classes are renamed",
);
check(
  bundle.css.source === ".fhintp\\:flex{display:flex}.fhint-scroll{}",
  "stylesheet classes are renamed, others kept",
);

console.log(`Premium split: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
