# CLAUDE.md

This file provides guidance to Claude Code when working with code in this repository.

## What this is

**FoundHint** — a WordPress plugin that builds a local SEO command center:
business profile, locations, services, an audit with a score, and (planned) Google Business Profile sync and ranking tracking.

The PHP side is a flat set of top-level **modules**, each a thin dispatcher
class with a static `init()` owning one subdirectory of classes. The admin
is a Vite-built React SPA mounted on a single WordPress admin page.

The data layer (business, locations, opening hours, services), its REST API
and the admin screens for all of it are built.

**Schema is Premium, all of it** (owner's decision, 2026-12-12): this plugin
prints no JSON-LD, has no schema code, route, setting or audit rule, and
runs nothing on a visitor's page. FoundHint Premium builds and prints the
markup. No text here may say the free plugin publishes structured data.

The Schema Manager, post scheduling, blog sharing, reply
templates and auto-reply are **FoundHint Premium**: their React screens are here, marked Premium and blurred or
disabled without the add-on; their server side is all in the add-on — see
*Free/Pro* below.

The sibling `local-seo` plugin in this same directory is the reference for
the *product*: its `docs/DATABASE.md`, `API.md` and `FEATURES.md` describe
the model and the features this plugin grows into. Take the requirements
from there; the structure is defined here.

## Commands

```bash
npm run dev              # Vite dev server for the admin React SPA (vite.admin.config.js)
npm run build            # Production build → assets/build/admin (the SPA) and assets/build/editor
npm run build:premium    # FoundHint Premium's own screens (src/premium) → ../found-hint-premium/assets/build/app
npm run dev:premium      # the same, rebuilt on every change
npm run dev:editor       # Vite dev server for the block editor's GBP Posting popup (src/editor)
npm run lint              # eslint over src/
npm run plugin:prepare    # build + copy everything (minus buildExclude globs in package.json) into ./build
npm run plugin:publish    # plugin:prepare + zip ./build into found-hint.zip (folder inside: foundhint-local-seo/)
composer install          # installs dev tooling (PHPCS + WPCS) — no runtime PHP deps
composer lint              # vendor/bin/phpcs — WordPress Coding Standards check (see phpcs.xml.dist)
composer lint:fix           # vendor/bin/phpcbf — auto-fix what's mechanically fixable
```

```bash
php tests/Smoke/domain-logic.php       # validation, hours parsing, limits, redaction
php tests/Smoke/schema-format.php      # dbDelta formatting rules on every definition
php tests/Smoke/rest-routes.php        # every route is registered and guarded
php tests/Smoke/onboarding.php         # the guided-setup position store
php tests/Smoke/google.php             # the OAuth handshake
php tests/Smoke/google-profiles.php    # profile sync and mapping rules
php tests/Smoke/audit.php              # the rule set, scoring and the registry
php tests/Smoke/dashboard.php          # the score trend and what the card may claim
php tests/Smoke/google-refresh.php     # categories, attributes and photos read from a listing
php tests/Smoke/posts.php              # post mapping to/from Google, validation, photo reachability
node tests/Vite/forward-refs.mjs      # ui/ components take refs on WordPress's React 18
node tests/Vite/premium-split.mjs     # src/premium stays out of the release; shared modules; class prefix
```

The smoke suites run on plain PHP against stubbed WordPress
(`tests/Smoke/bootstrap.php`), so a failure is a real logic bug rather than
an environment problem. They cover what can be proved without a database.

**Anything touching `$wpdb` is proved separately, against a real one:**

```bash
docker exec foundhunt_app php \
  /var/www/html/wp-content/plugins/found-hint/tests/Integration/database.php
```

`tests/Integration/activity.php` covers the dashboard's activity and search
terms caches and routes (Google answered in-process): one read per listing
or month range, the hourly refresh limit, and every state.

`tests/Integration/review-sync.php` covers reading reviews from Google
(Google answered in-process): short reads, the page cap, and when a review
is marked removed.

The site is `foundhunt_app` in Docker — `http://localhost:8100`, phpMyAdmin
on `:8101`. That suite covers dbDelta idempotency, every repository round
trip, the cascades, plan limits and capability denial. **It runs against
its own tables**: it swaps `$wpdb->prefix`, since `Tables::name()` reads the
prefix at call time, then drops them and restores the options it stamped.
Keep it that way — a verification suite that eats the developer's own data
gets run once and then never again.

**Options are not swapped with the prefix** — `$wpdb->options` is fixed at
load, so a suite writes the site's real options. Never put fake Google
tokens there: a real request on the site (WP-Cron) picked them up once,
Google refused them, and the owner's connection was cleared. Keep them in
memory with `pre_option_fhint_google_tokens` /
`pre_update_option_fhint_google_tokens` (see `review-sync.php`), and call
`wp_cache_flush()` before restoring options, so a restore is never skipped
because another request changed the row meanwhile.

Two rules divide cleanly between them, and it is worth knowing which owns
which: the **two-space `PRIMARY KEY  (id)`** rule is static
(`schema-format`), because it causes no repeated `ALTER` and MySQL cannot
reveal it; a **wrong column type** is only visible against MySQL, and
`database.php` prints dbDelta's own explanation when it finds one.

When you add a test, mutate the code it covers and confirm the test fails.
A test that passes against broken code is worse than no test, because it
buys confidence it hasn't earned.

## Architecture

### PHP bootstrap and module dispatch

`found-hint.php` defines the singleton `FHINT` class (`fhint()`), which on
`plugins_loaded` fires `fhint_loaded`, which calls `init_plugin()` →
`dispatch_hooks()`. That method is the single source of truth for which
top-level modules exist:

```
FHINT\App\Core\Capabilities::init();  // grants manage_fhint via user_has_cap
FHINT\Installer::check_update();      // version-gated dbDelta migrations
FHINT\Database::init();               // table creation + init-hook wiring
FHINT\API::init();                    // registers all REST controllers
FHINT\Admin::init();                  // only if is_admin()
```

Every top-level namespace (`API`, `Admin`, `Database`) follows
the same pattern: a thin dispatcher class with a static `init()` that
instantiates one class per sub-concern and calls its hook-registration
method (`register_routes()` via `rest_api_init` for REST controllers).
**When adding a capability, add a new class under the matching
`includes/<Module>/` directory and register it in the parent dispatcher —
don't bolt more logic onto an existing unrelated class.**

There is no admin-ajax module: **REST is the only data path.**

Autoloading: `FHINT\` → `includes/`, `FHINT\Libs\` → `libs/` (Composer
PSR-4, see `composer.json`). `includes/functions.php` holds only non-class
global helpers (`fhint_setting()`, `fhint_rest_url()`, `fhint_table()`);
`includes/hooks.php` holds only truly global hook wiring with no natural
owner.

### Directory map

```
includes/
├── API.php                 dispatcher + namespace/version/route-name constants
├── API/                    one WP_REST_Controller subclass per resource
├── Admin.php               dispatcher (is_admin() only)
├── Admin/Menu.php          the single top-level page that mounts the SPA
├── Admin/Enqueue.php       Vite bundle loading, gated to our own screen
├── App/Core/               cross-cutting: Settings, Capabilities, Limits, Logger, Validator
├── App/<Domain>/           business logic, one folder per domain area
├── Database/Tables.php     the one place a table name is spelled out
├── Database.php            create_tables() + init-hook wiring
├── Database/               one Create<Name>Table class per table
├── Installer.php           activation + version-gated migrations
├── functions.php           global non-class helpers only
└── hooks.php               global hook wiring only
src/admin/                  Vite-built React SPA (see below)
src/premium/                FoundHint Premium's screens; built into the add-on, never released here
assets/build/               Vite output, gitignored — never hand-edit
assets/static/              hand-written, directly-enqueued, no build step
libs/assets.php             vite-for-wp integration (FHINT\Libs\Assets)
```

Business logic belongs in `includes/App/<Domain>/` — one folder per domain
area, e.g. `App/Business/`, `App/Location/`, `App/Service/`. Dispatchers
and controllers stay thin: a REST controller validates and delegates, it
doesn't hold rules.

### Database

All custom tables live in `includes/Database/Create*Table.php`, each a
single static `up( $prefix, $charset_collate )` that runs `dbDelta()`.
`Database::create_tables()` runs them all; `Installer` handles version-gated
migrations (`maybe_run_migrations()`) for existing installs — schema changes
that dbDelta can't express (DROP COLUMN, backfills) go there, each guarded
by a live column check so it's safe to call repeatedly.

Rules that apply to every table:

- Entity data goes in custom tables; `wp_options` holds **preferences only**
  (that's what `App\Core\Settings` is for — one serialized option,
  dot-notation access, and a key must exist in `defaults()` before it can
  ever be persisted).
- Always resolve table names through `fhint_table( 'name' )` — never
  hardcode the `{$wpdb->prefix}fhint_` prefix.
- **dbDelta formatting is load-bearing.** One field per line, two spaces in
  `PRIMARY KEY  (id)`, uppercase `KEY`, every key named, types written
  exactly as MySQL reports them. Get it wrong and dbDelta re-issues the same
  `ALTER` on every request. After any schema change, verify `dbDelta()`
  returns an empty array against an up-to-date database.
- No foreign keys — hosts vary in storage engine.
- Timestamps stored as UTC (`current_time( 'mysql', true )`).
- The docblock above each `Create*Table` class is the authoritative
  documentation of that table's columns and any status lifecycle. Document
  every column there, and say what a value *means*, not just its type.
- **DDL never runs on a front-end request.** `Installer::check_update()`
  guards on `is_admin() || WP_CLI || wp_doing_cron()`. Don't remove that
  guard: a traffic burst against a stale version option would otherwise
  have every concurrent visitor racing dbDelta.

### REST API

**Full endpoint reference: [`includes/API/README.md`](includes/API/README.md)**
— routes, payloads, every error and validation code, and the partial-update
and opening-hours rules. Update it in the same commit as a route change.

`includes/API.php` is the dispatcher; every sub-controller under
`includes/API/` extends `WP_REST_Controller`, exposes a static `init()`, and
registers its own routes on `rest_api_init`. Namespace and version constants
live centrally on `FHINT\API` (`NAMESPACE_NAME` = `fhint`, `VERSION` = `v1`)
— reference those constants rather than hardcoding route strings.

- Every route needs a real `permission_callback`. `__return_true` is a bug.
  Use `FHINT\App\Core\Capabilities::manage()`, which resolves this plugin's
  own `manage_fhint` capability.
- Declare `args` with `sanitize_callback` and `validate_callback`. Don't
  hand-parse `$request->get_params()`.
- `WP_Error` with a machine code and a correct status (400 validation, 403
  capability, 404 missing, 409 conflict).
- Validation errors should return per-field machine codes so the React form
  can attach each message to its own input.

### Capabilities

`manage_fhint` is granted at runtime via the `user_has_cap` filter to anyone
who can `manage_options` — nothing is written to role records, so activation
and uninstall never mutate roles and no orphan capability survives removal.
Filter the required capability with `fhint_manage_capability`.

## PHP rules

- **PHP 7.4 minimum.** No `enum`, no constructor property promotion, no
  `match`, no named arguments.
- **WordPress Coding Standards**, checked by `composer lint`. Tabs,
  `snake_case` methods/functions, `array()` over `[]` in PHP files.
- One class per file. Namespace maps to path: `FHINT\API\Business` →
  `includes/API/Business.php`.
- Every PHP file starts with `defined( 'ABSPATH' ) || exit;`.
- Prefixes: constants `FHINT_`, options `fhint_`, hooks `fhint_`, tables
  `{$wpdb->prefix}fhint_`, text domain `foundhint-local-seo` (= the WordPress.org slug), REST namespace
  `fhint/v1`, admin page slug `fhint`.

### Security — non-negotiable

- Every `$wpdb` call with a variable goes through `$wpdb->prepare()`. Table
  names can't be prepared — they come from `fhint_table()`, never input.
- Every admin screen and REST route checks `Capabilities::manage()`.
- Every state-changing request checks a nonce (`X-WP-Nonce` for REST).
- Sanitize on input, escape on output — both, every time.
- Never trust client-side validation; validate server-side on every write
  regardless of what the UI already checked.
- Never log secrets, tokens, or credentials.

## Admin React SPA

### Stack

| Concern | Use |
|---|---|
| React | WordPress's own `react` / `react-dom` / `react-jsx-runtime` scripts (18.3 today) — **not bundled** |
| Routing | `react-router` (`createHashRouter`) — client-side, under one WP page |
| Components | shadcn/ui (`src/admin/components/ui/`) + base-ui primitives |
| State | Redux Toolkit + RTK Query (`src/admin/store/`) |
| HTTP | RTK Query `fetchBaseQuery`, nonce from `window.FHINT` |
| i18n | `@wordpress/i18n` (`__()`) with the `foundhint-local-seo` text domain — WordPress's `wp-i18n`, not bundled |
| Styling | Tailwind CSS v4, classes prefixed `fhint:` (see `components.json`) |
| Build | Vite (`vite.admin.config.js`) via `@kucrut/vite-for-wp` |

One real WordPress admin page (`Admin\Menu`, slug `fhint`) mounts the SPA
into `#fhint-app`; every sub-page is a hash route. **WordPress shows one
FoundHint menu entry and no submenus** — clicking it opens the dashboard,
and the plugin's own sidebar is the navigation. Adding a screen means a
route in `routes.jsx` and an entry in the sidebar; do not add
`add_submenu_page()` calls back.

### Rules

- **REST is the only data path.** No `admin-ajax` for new work, no form
  POSTs, no data smuggled through hidden inputs.
- **Bootstrap the first paint.** `Enqueue::bootstrap_data()` →
  `wp_localize_script` → `window.FHINT`, read by
  `src/admin/store/api/baseApi.js`. Never put secrets there — it's page
  source.
- **Assets load on our screen only.** `Enqueue` gates on the exact hook
  suffix `toplevel_page_fhint`. Verify by loading an unrelated admin page
  and grepping the HTML for `fhint-admin`. Shared look lives in
  `src/admin/styles/theme.css` (FoundHint-only selectors). This plugin never
  loads the second bundle, `assets/build/editor` (`src/editor`: the GBP
  Posting popup in the block editor) — FoundHint Premium does, on a blog
  post, while blog sharing is on.
- **CSS never reaches WordPress's own interface** — not even on our
  screen (Plugin Directory review). Tailwind's reset runs inside `@scope`:
  `src/admin/preflight-scoped.css` (the app's `#fhint-app` and the
  `[data-base-ui-portal]` containers its popups render into). It is a copy
  of Tailwind's preflight; regenerate it after a Tailwind upgrade. Class
  names we own are `fhint-` prefixed (`.fhint-scroll`).
- **Field errors come from the server.** REST returns machine codes; the
  client maps them to translated strings.
- **Every string through `__()`** with the `foundhint-local-seo` text domain.
  It must equal the WordPress.org slug. Plugin Check derives the expected
  domain from the folder name, so run it on the installed release
  (`foundhint-local-seo/`), not on this repo folder (`found-hint/`), or it
  reports a false `TextDomainMismatch` on every string. Never change the
  domain to `found-hint`.
- **Accessibility is a requirement.** Labels on every control, visible focus
  states, `aria-live` for save/error notices, focus moved to the heading on
  route change, never status by colour alone.
- Add shadcn/ui primitives with the CLI rather than hand-rolling a component
  the library already has:

  ```bash
  npx shadcn@latest add <component>
  ```

  `components.json` is configured (`style: base-vega`, `prefix: fhint`,
  `baseColor: neutral`, Lucide icons, JSX not TSX). Twenty primitives are
  already in `src/admin/components/ui/`.
- **Never let a React component file grow past 150 lines.** Before it does,
  split it: data and side effects into a hook (`<screen>/hooks/`), pure
  helpers into `<screen>/lib/`, and each visual block into its own
  component. A screen's `index.jsx` lays the screen out and little else —
  `pages/reviews/` is the worked example. Generated `components/ui/**` files
  are exempt.
- **Use Tailwind's spacing scale, never a bracketed pixel value, for
  spacing and sizing.** Tailwind v4 takes any multiple of `0.25` (one unit
  is 4px), so every whole pixel has a scale class: divide by 4. Write
  `fhint:size-5.5` (22px), not `fhint:size-[22px]`; `fhint:size-3.25`
  (13px), not `fhint:size-[13px]`; likewise `fhint:px-5.5` over
  `fhint:px-[22px]` and `fhint:min-h-17` over `fhint:min-h-[68px]`. This
  covers `size`, `w`, `h`, `min-*`/`max-*`, padding, margin, gap, inset and
  translate. Brackets stay only where there is no spacing scale — a font
  size like `fhint:text-[12.5px]`, letter-spacing, a colour.

### React comes from WordPress

Plugin Directory guideline 13: a plugin uses the libraries WordPress ships
instead of bundling its own, and Plugin Check fails a bundle that inlines
React. The Vite config therefore:

- **`wp_scripts()`** (vite-for-wp) turns `react`, `react-dom`,
  `react-dom/client`, `react/jsx-runtime` and `@wordpress/*` imports into
  WordPress's globals. `Enqueue` lists `react`,
  `react-dom`, `react-jsx-runtime` and `wp-i18n` as dependencies —
  `react-jsx-runtime` is why the plugin requires WordPress 6.6.
- **`vite/wp-require.js`** gives CommonJS packages (react-redux's
  use-sync-external-store) a `require()` that returns those globals;
  without it the bundle throws on load.
- **`vite/forward-refs.js`** wraps every component in `components/ui/` in
  `forwardRef` at build time. shadcn writes them for React 19, where `ref`
  is a prop; on React 18 a ref given to a plain function component is
  dropped, and Base UI passes one whenever our component is its `render`
  (`render={<Button />}`). The files themselves stay untouched, so the CLI
  can still regenerate them. Proved by `node tests/Vite/forward-refs.mjs`.

Write code that runs on **React 18 and 19**: `npm` pins `react@18.3` to
match WordPress, so no React 19-only API (`use()`, `<Context value>` as a
provider, form `action` functions, `ref` as a prop on our own components —
use `forwardRef`, ref cleanup functions, `inert` as a boolean — React 18
drops it with a warning). When WordPress moves to React 19
the bundle needs no change. Test with `SCRIPT_DEBUG` on: it loads React's
development build, the only one that prints its warnings.

### Working with generated components

- **Class merging comes from the `cn` package**, not a local helper —
  generated components `import { cn } from "cn"`. There is deliberately no
  `src/admin/lib/utils.js`: keeping a second implementation would put two
  mergers in one bundle and mean hand-editing every component the CLI
  generates.
- **Don't reformat or hand-edit `components/ui/**`.** Regenerating a
  component silently reverts the edit. ESLint exempts that directory from
  `no-unused-vars` for the same reason. If a primitive needs different
  behaviour, wrap it in your own component outside `ui/`.
- **`.npmrc` sets `legacy-peer-deps=true`**, because `eslint-plugin-react`'s
  peer range still tops out at ESLint 9 while this project is on 10. Without
  it the shadcn CLI cannot install anything — it shells out to `npm install`
  and dies on the conflict.
- A clean `npm run build` does **not** prove a component works: Vite
  tree-shakes anything unimported, and a build never executes a component.
  Build an SSR entry and run it in Node to catch compile *and* runtime
  errors without a browser — and load the real bundle in a browser against
  a mocked API before calling a screen done. The select bug below survived
  a clean build, a clean lint and a passing SSR render.
- **Build URLs with query strings through `withQuery()`**
  (`store/api/baseApi.js`). On plain permalinks the base already holds
  `?rest_route=`, and a second `?` is a 404 `rest_no_route`.
- **Never pass `undefined` as a controlled component's value.** Base UI
  treats `undefined` as "uncontrolled" on first render and then ignores the
  real value when it arrives, so a saved value shows as the placeholder
  forever. Use `null` for "nothing selected": `value={x || null}`.
- **Base UI selects need `items`** (`[{ value, label }]`) on the root for
  the trigger to show a label without the popup being opened, since the
  options live in a portal that is not mounted until then.

## Brand

Product name in the UI: **FoundHint** (the `FHINT` token is the *code*
prefix only — namespace, constants, hooks, slugs — never user-facing copy).
Primary accent `#FF6B35`, dark sidebar — from the FoundHint prototype; see
project memory (`project_ui_prototype_foundhint`) and `docs/NAVIGATION.md`
for the dashboard card composition and copy tone. (Ignore any Free/Pro
gating pattern described there — see *Free/Pro*.)

## Performance rules

- Audits never run on a front-end request; the front end reads stored
  results.
- Cache audit results; invalidate on write.
- No external HTTP during page rendering, ever.
- Watch for N+1: load a location's hours in one query, not one per day.

## Free/Pro

**WordPress.org Guideline 5 (trialware) applies to everything here.** The
free plugin must be fully functional on its own and, by the guideline, must
not contain any feature that is locked, disabled, limited, greyed out, blurred, or shown
"read-only until you upgrade". It must not know about licences. A version
was rejected for exactly this (2026-11): Premium UI lived in this bundle
behind `hasPro()`. That code was removed; the pre-removal state is on the
branch `backup/develop-pre-wporg-review` (never merge it back: it predates
every review fix). With those features out, the plugin was **approved on
WordPress.org after 1.2.7** (reported 2026-12-11).

**Owner's decision, 2026-12-11 and 12: the Schema Manager, post scheduling,
reply templates, auto-reply and blog sharing are back, as Premium screens in this bundle**
(blurred, disabled or a marked card without the add-on), knowing Guideline 5
is what the plugin was closed for. It covers those five features only.
Writing posts with AI is still out; what went, where the code is and each one's status are in
[`docs/REMOVED-FEATURES.md`](docs/REMOVED-FEATURES.md).

**Dashboard rebuild:** roadmap, phases and open decisions in
[`docs/DASHBOARD-PLAN.md`](docs/DASHBOARD-PLAN.md). The ranking-grid cards
and the SEO audit card come later (the audit is not finished); no card
there may be locked, badged PRO or quota-limited.

- **Schema is split out** (owner's decision, 2026-12-13): its source stays in
  this project, in `src/premium/`, but `npm run build:premium` builds it into
  FoundHint Premium, and neither source nor bundle is in this plugin's
  release (`buildExclude`). Here the Schema screen is a description, a
  picture and a link (`SchemaIntro`) — no controls. The add-on registers the
  real screen on `window.FHINTApp` (`src/admin/lib/extensions.js`). Nothing
  in `src/admin` or `src/editor` may import from `src/premium`. Strings there
  use the add-on's text domain, `found-hint-premium`. State a Premium screen
  shares with the app goes in `vite/shared-modules.js`; raise
  `Enqueue::APP_API` with it. The other four features still follow the rules
  below until they are split the same way.
- **A Premium screen here is only React.** Its routes, tables, settings,
  jobs and rules live in FoundHint Premium. No PHP in this plugin may
  refer to Premium, a licence or a plan.
- **Ask `hasPro( feature )`** (`src/admin/lib/pro.js`, from `window.FHINT.pro`,
  which the add-on fills in) and call its routes through `proRestUrl()`.
  Without the feature: no request to Premium, and the screen is blurred
  (`LockedTab`, with `inert` set by hand), the control disabled, or — on
  Reviews — a card saying what it does (`AutoReplyBand`, `TemplatesUpsell`),
  with `SoonTag kind="pro"` or "Premium" in words.
- **Never take a working free feature away to do it.** The
  reply dialog keeps its built-in reply (`QuickReply`) without the add-on.
  The one exception is schema — the screen and the markup — which the
  owner made Premium.
  Nothing else in the plugin may be locked, limited or blurred.
- **Allowed:** generic, documented extension hooks (`fhint_limits` — free
  defaults are unlimited and must stay so —,
  `fhint_post_sources`, `fhint_post_statuses`,
  `fhint_post_list_args`, `fhint_post_presented`, `fhint_post_needs_ready`,
  `fhint_post_refused`, `fhint_admin_bootstrap_data`). Docblocks describe them generically, never
  as "for Pro".
- **Allowed:** a plain link to the add-on (plugin-row action link, a neutral
  readme FAQ).

**FoundHint Premium** (`../found-hint-premium`) is a separate add-on that ships
its own code — PHP and, when it needs screens, its own admin bundle and
storage. Ship the free release a Premium release depends on first.

The one extension point for numbers is `App\Core\Limits`, whose
`fhint_limits` filter can change ceilings; there is deliberately no generic
registry or DI layer. If an add-on needs more, add narrow, generic filters
at the specific points it needs and document them.

## Never do

- Put business logic in a dispatcher, a REST controller, or an admin class —
  it belongs in `includes/App/<Domain>/`.
- Store entity data in `wp_options`.
- Run DDL on a front-end request.
- Load the admin bundle on any page other than `toplevel_page_fhint`.
- Hardcode a table name instead of going through `fhint_table()`.
- Commit a `.env`, credentials, or an API key.
