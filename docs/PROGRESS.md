# Progress

**The single source of truth for step status.** Update this file whenever a
step finishes: what shipped, and how it was verified — the evidence, not the
intent. Name any bug the verification caught.

Last updated: step 101. The data layer, its REST API and the admin screens
for everything it covers exist. The Schema Manager is built in FoundHint
Premium and matches the design (`FoundHint Schema (1).html`): six tabs —
01 Organization, 02 LocalBusiness, 03 Locations (list, setup, branch
editor, separate businesses, "Create location page"), 04 Services, 05
Website structure, 06 Settings — and Premium prints the site's schema
itself, one `@graph` per page. Premium builds its own release zip with
`npm run plugin:publish`. What is still open is the unticked items in
`docs/SCHEMA-PLAN.md`: the WP-Cron live check, SoftwareApplication (Q4),
Step 6's QA and release checks, and the last "Pro" → "Premium" copy.

## Step 0 · Scaffold — done

Module skeleton, build pipeline and tooling.

**Shipped:** `found-hint.php` singleton bootstrap
(constants → autoload → `plugins_loaded` → `fhint_loaded` →
`dispatch_hooks()`); module dispatchers; `App/Core/Capabilities`;
`Admin/Menu` + `Admin/Enqueue`; the Vite + React + Redux Toolkit + RTK Query
+ shadcn/ui admin shell; Composer PSR-4 + PHPCS; ESLint/Prettier;
`scripts/build.cjs` + `zip.cjs`; `libs/assets.php`.

**Verified:** PHPCS clean; Vite build clean and the *compiled bundle*
grepped for `window.FHINT` / `fhint-app` / `fhint:` classes rather than
trusting the source. A stubbed-WordPress boot run twice proved all modules
dispatch as admin (menu registers 9 pages, all requiring `manage_fhint`)
and that a front-end request registers **zero** admin hooks. Asset gating
was proved by behaviour: `edit.php` and `index.php` load nothing,
`toplevel_page_fhint` resolves the real manifest and enqueues
`fhint-admin`.

**Bug caught:** the installer ran `dbDelta` and wrote options on front-end
page loads. `check_update()` now guards on
`is_admin() || WP_CLI || wp_doing_cron()`, inside the installer so no call
site can bypass it.

## Step 1 · Prefix rename — done

Every code-level prefix became `FHINT`/`fhint`: namespace, constants, hooks,
options, capability (`manage_fhint`), table prefix (`fhint_`), REST
namespace (`fhint/v1`), menu slug, script handle, `window.FHINT`, and the
Tailwind class prefix (`fhint:`). The product name "FoundHint" and the
`found-hint` text domain/slug were deliberately left alone.

**Verified:** autoload smoke test resolved every class and asserted the
constants; the compiled bundle was grepped for the new tokens; PHPCS and the
Vite build stayed clean.

**Bug caught:** `composer.json`'s PSR-4 map still pointed at the old
namespace, so nothing autoloaded until it was updated and the autoloader
regenerated — caught because the smoke test loaded classes rather than
assuming a rename had worked.

## Step 2 · Data layer and REST API — done

The seven tables, the domain rules, and the REST surface for business,
locations, opening hours, services and settings.

**Shipped:**
- `Database/Tables.php` — the one place a table name is spelled out, plus
  `exists()` / `missing()` for self-repair.
- Seven `Database/Create*Table.php` classes, each documenting every column
  in its docblock: business, locations, location_hours, services, audits,
  audit_issues, logs.
- `App/Core/` — `Validator` (email, URL, phone, country, currency,
  timezone, date, time normalisation, coordinate ranges), `ValidationResult`
  (per-field machine codes), `Limits` (Free: 1 location, 5 services, raised
  by the `fhint_limits` filter), `Logger` (event log with central credential
  redaction, retention purge), `Settings` (one serialized option).
- `App/Business/`, `App/Location/`, `App/Service/` — entity rules
  (sanitise/validate/format) and repositories with prepared SQL,
  transactional cascades and slug uniqueness.
- `App/Location/OpeningHours.php` — the week model: parses both documented
  payload shapes, validates overlaps and zero-length periods, and shapes
  the response grouped by day in display order.
- `App/Nap/Nap.php` — the single reader of name/address/phone/hours,
  resolving location first, business second.
- `API/` — `AbstractController` (envelope, permission check, validation
  error shape, `args()` that injects a `validate_callback`), plus
  `Business`, `Locations`, `Services` and `Settings` controllers.
- `uninstall.php` — drops tables and options **only** on explicit opt-in.
- Daily `fhint_purge_logs` cron, reconciled on `init`, cleared on
  deactivate.

**Verified** — three smoke suites, 566 assertions, 0 failures:
- `tests/Smoke/domain-logic.php` (84) — validation, sanitisation, hours
  parsing, limits, redaction, with WordPress absent.
- `tests/Smoke/schema-format.php` (248) — every dbDelta formatting rule on
  every table: two spaces in `PRIMARY KEY`, named keys, one definition per
  line, no foreign keys, no `CURRENT_TIMESTAMP` defaults. Also asserts no
  table name is hardcoded outside `Database/`.
- `tests/Smoke/rest-routes.php` (234) — every route registers under
  `fhint/v1`, every endpoint has a real permission callback (and never
  `__return_true`), every argument has a `validate_callback`.

**The suites were mutation-tested rather than trusted.** Four deliberate
defects were introduced one at a time and each was caught: a single-space
`PRIMARY KEY (id)`; `Limits` ignoring its filter; an unconfigured day
reporting as configured; and a route swapped to `__return_true`. Restoring
each returned the suites to green.

**Bug caught:** `dispatch_hooks()` still called the deleted `Ajax` module
after the admin-ajax scaffolding was removed — a fatal on every request,
found by re-running the boot simulation rather than assuming the deletion
was clean.

**Not verified — the significant gap.** No code here has touched a real
database. Local's MySQL was not running, so:

1. `dbDelta` has never actually created these tables.
2. **Idempotency is unproven.** The formatting rules are checked
   statically, but only running `dbDelta()` twice against real MySQL proves
   it returns an empty array the second time.
3. No repository has been exercised: no insert, update, cascade delete,
   transaction rollback or slug-collision path has run.
4. No REST route has been called over HTTP; the 401/403 behaviour is
   asserted from registration, not from a logged-out request.

Do that first, before building anything on top: start Local, activate the
plugin, confirm the seven tables appear, run `dbDelta` a second time and
assert it reports no changes, then drive the routes with real payloads.

## Step 3 · Admin screens — done

The screens for every feature the API actually backs, built from the
prototype's design language with shadcn/ui on Tailwind v4.

**Shipped:**
- RTK Query slices, one per resource (`store/api/{business,locations,services,settings}Api.js`),
  unwrapping the `{ data, meta }` envelope.
- `lib/errors.js` — all 38 domain codes mapped to sentences, plus handling
  for both documented error shapes (`data.fields` machine codes and
  WordPress's `data.params`).
- Screens: Dashboard, Business, Locations (list + detail), Services,
  Settings. Shared pieces: `PageHeader` (moves focus to the heading on
  route change), `SectionCard`, `NoticeBar`, `RequestError`.
- `OpeningHoursEditor` — the full week, preserving the three-state model
  (not set / closed / open) and split shifts, and omitting unset days from
  the payload so "never said" is never published as "closed".
- Design tokens retuned from the prototype's own stylesheet: square corners
  (`--radius: 0`), warm neutrals, Archivo, `#ff6b35`. Applied through the
  theme so shadcn primitives inherit them rather than being overridden
  per call site.
- `Admin\Enqueue` now localizes a `reference` block (business types,
  statuses, timezones) so selects read their options from the server
  instead of duplicating a filterable PHP list in JavaScript.

**Deliberately not built,** because the feature behind them does not exist:
the health score, Google Business Profile, ranking grid, performance and
"fix first" cards from the prototype, and the Schema and SEO Audit screens.
A card showing an invented number is worse than an absent one — it is
indistinguishable from a real reading. `schema_mode` is likewise stored by
the API but has no control, because nothing reads it yet.

**Removed:** the `Schema`, `SEO Audit` and `Google Business Profile` pages,
routes and menu entries; five unused shadcn components (checkbox,
dropdown-menu, radio-group, tabs, tooltip).

**Verified in a browser, not just built.** The production bundle was loaded
in a harness with the REST API mocked, and every screen driven: business
and location forms populated from the API, the services table with its
ordering controls correctly disabled at both ends, the add-service dialog,
settings with live system figures, and the hours editor round-tripping a
week containing a split shift, an explicitly closed day and two unset days.
An SSR pass also renders all eight routes, so a runtime error cannot hide
behind a passing build (Vite tree-shakes anything unimported).

**Bug caught:** the business type select showed its placeholder instead of
the saved value. The cause was `value={x || undefined}` — `undefined` makes
Base UI's select uncontrolled on first render, so the real value arriving
with the profile was ignored. Isolated by comparing against the location
and hours selects, which always pass a string and worked; fixed by passing
`null`. Only visible by looking at the running UI: it builds, lints and
renders without complaint.

## Step 4 · Guided setup — done

A six-step wizard at `#/setup`: welcome, business, address, hours, services,
finish.

**The wizard stores a position and nothing else.** Every value it collects
goes through the ordinary resource endpoints — the business step calls
`PUT /business`, exactly as the Business screen does. `/onboarding` has no
write path for content, because a second one would mean a second set of
validation rules to keep in step, and it is what would let "start over"
destroy real work.

**Shipped:**
- `App\Onboarding\Onboarding` — the position store. One option
  (`fhint_onboarding`) holding `status, current, completed, skipped,
  started_at, ended_at`, and six actions: `go`, `complete`, `skip`,
  `finish`, `dismiss`, `restart`.
- `API\Onboarding` — `GET|POST|PUT|PATCH /onboarding`, both methods
  returning the same state object so no client needs a follow-up read.
  `action` and `step` are validated against their enums.
- Per-step status is computed from the **live repositories** on every read,
  not from a stored flag, so a value entered on the ordinary Business or
  Locations screen counts the step as done without the wizard being opened.
  A step is done when the data exists **or** the user walked it — walking
  `hours` without setting a day is a legitimate answer, because unset is not
  closed.
- `pages/setup/` — `WizardShell` (sticky header, step strip, focus moved to
  the *step* heading on every change: the page has not changed, the step
  has), and one component per step.
- `store/api/onboardingApi.js`, routed at `#/setup` and listed in the
  sidebar and the WordPress submenu.

**Verified:** `tests/Smoke/onboarding.php` — 42 assertions, and
**mutation-tested** rather than assumed: adding a business name to the
position produced 2 failures, and making `restart` delete settings produced
1. It asserts the stored keys are exactly those six, that no `name`,
`address`, `phone`, `email`, `website` or `city` field appears, and that a
restart leaves every other stored option byte-for-byte identical.

The whole flow was then **driven in a browser** against a stateful mock,
welcome through finish, and the request log checked rather than the screen
alone: eleven writes, of which `/onboarding` carried six position moves and
every value went to `PUT /business`, `POST /locations`, `PUT /locations/12`
and `POST /services` — the architectural rule holds in the running app, not
just in the source.

**Bug caught — in the test harness, not the plugin.** Every mutation looked
like it was being swallowed. The cause was the mock: RTK Query's
`fetchBaseQuery` calls `fetch(request)` with a `Request` object, so the
method and body live on *it*, while the mock read `opt.method` and
`opt.body` from an always-empty second argument. Every mutation therefore
arrived as a `GET`. Worth recording because the symptom pointed squarely at
the application and cost a long detour through store and fiber inspection
before the harness was suspected.

## Step 5 · Sidebar — done

Rebuilt against the prototype's own rendered styles rather than a
screenshot: a white 236px panel closed by a 2px `rgb(32 30 29 / 40%)` rule,
a 30px mark over `FOUNDHINT / LOCAL SEO`, rows uppercase 12.5px/800 on
`#eae7e7` hairlines, and an active row set larger (13.5px) in `#fff1eb` on
`#8a3b12` behind a 3px `#ff6b35` bar — indented 6px further than an
inactive row, which is what makes the bar read as pushing the label aside
rather than sitting on it. The footer carries the permanent plan strip.
Two tokens were added for values the design system did not yet name:
`--sidebar-sub-foreground` (#444141) and `--sidebar-chevron` (#9b9797).
Verified by reading computed styles back out of the running bundle and
diffing them against the prototype's: zero differences.

**The prototype's expandable groups are reproduced only where the children
are real destinations.** There, most sub-links do not navigate. Here a
group survives for Business and Settings, whose children jump to actual
sections of those screens — `SectionCard` now takes an `id`, and the seven
sections carry one. Dashboard, Setup, Locations and Services stay plain
rows because each is a single destination. Schema, Landing Pages, SEO
Audit, Google Business Profile, Ranking Grid, Performance and
Recommendations remain absent: no engine, and a row opening an empty screen
reads as broken rather than unbuilt. The prototype's "See what Pro unlocks"
button is likewise left out until there is something for it to open.

A group opens by itself when its screen is the current one and closes when
you leave, so the sections of the page you are on are always listed.
Jumping to a section moves focus to its heading, not just the scroll
position — otherwise only sighted users actually arrive.

**Two races, both found by testing rather than by reading.** A jump from
another screen first did nothing at all: the lookup ran before the
destination had mounted and loaded. Waiting on frames fixed that case but
was the wrong instrument — `requestAnimationFrame` is throttled to a stop
in a background tab, which is also why the first test of the fix appeared
to hang. A `MutationObserver` waits on the DOM change itself. Then the
opposite case surfaced: when the destination's data was already cached the
section existed immediately, the reveal ran inline, and the screen's own
`PageHeader` — whose mount effect runs *after* the sidebar's, since the
sidebar is higher in the tree — took the focus straight back. Revealing
from a task instead of inline settles both, because a task runs after every
effect in the commit.

Verified across four cases in a browser with a deliberately slowed mock:
cross-screen into a still-loading screen, same-screen, and cross-screen
twice more with the data already cached. All four land on the requested
section with focus on its heading.

## Step 6 · Google Business Profile connection — done

OAuth 2.0 against Google, a Connection screen, and a disconnect that
actually revokes.

**The site uses its own Google Cloud OAuth client.** The operator creates a
project, enables the Business Profile APIs and pastes the client id and
secret in. That is more setup than a hosted broker would be, and it was the
only honest option: a broker means every site's tokens passing through a
server this plugin does not have, and a client secret shipped inside a
plugin download is not a secret. `App\Google\OAuth` is the seam, so a
broker can be added later without the rest of the module knowing.

**Shipped:**
- `App\Google\Credentials` — the client id and secret, in their **own**
  option rather than `Settings`, because `GET /settings` returns that whole
  option to the browser. An empty value on save means "keep the stored
  one", so the id can be corrected without re-entering a secret that is
  never sent back.
- `App\Google\Tokens` — token storage. Never logged, never sent to a
  browser.
- `App\Google\OAuth` — the handshake. Single-use `state` bound to the
  user who started it, PKCE (S256), `access_type=offline` and
  `prompt=consent`, and Google's own error strings turned into sentences an
  operator can act on.
- `App\Google\Connection` — coarse status (`not_configured`,
  `disconnected`, `connected`, `needs_reconnect`), the `admin-post.php`
  callback, transparent refresh, and disconnect.
- `API\Google` — `GET|DELETE /google`, `POST /google/credentials`,
  `POST /google/connect`. No route returns a token or a secret.
- `pages/google/` — the Connection screen, keeping the prototype's trust
  line verbatim: *"You sign in on Google's own page. FoundHint never sees
  your password, and nothing on your profile changes without your
  confirmation."* The redirect URI is shown for copying, because a mismatch
  is the usual reason a first connection fails and it fails on Google's
  side, where this plugin never gets to explain it.

**Security decisions worth keeping:**
- `state` defends the callback. Without it, anyone can send an
  administrator a link that connects the site to *their* Google account,
  and the site then publishes to a profile its owner does not control.
- PKCE defends the code against leaking through a referrer or proxy log.
  Google does not require it for a confidential client; it costs nothing
  and closes a failure that is invisible when it happens.
- **Google credentials are deleted on uninstall regardless of the
  "keep everything" opt-in.** That rule protects the operator's *work*; a
  refresh token is not work, it is a live grant to their Google account,
  and leaving one in the database of a site that no longer runs the plugin
  is a liability with nothing on the other side of the scale.

**Verified:** `tests/Smoke/google.php` — 73 assertions, Google never
called; answers come from a queue in the harness, which is the point, since
what needs proving is what this plugin does with an answer. Covered: the
challenge really is the S256 hash of the stored verifier, state is single
use and user-bound, a refresh response that omits a refresh token keeps the
stored one, `invalid_grant` clears the connection while a 500 or an
unreachable host **keeps** it, a 200 with no access token is a failure, and
partial consent reports `needs_reconnect`.

**Mutation-tested**, five defects introduced and all five caught: blanking
the refresh token on refresh (2 failures), not consuming the state (2),
dropping `prompt=consent` (1), clearing the connection on any refresh
failure (3), and leaking the client secret into the state sent to the
browser (3).

**Bug caught in the browser, not the tests.** The failure notice is
read-once on the server, but RTK Query served the cached copy on every
return to the screen, replaying a failure the operator had already dealt
with. Neither `isFetching` nor a cache patch fixed it — on a remount the
cached render is not loading, not fetching and not stale as far as the hook
is concerned. The rule that works is temporal: trust the notice only from a
read that *finished after the screen opened*.

**Not built:** listing business profiles and mapping them to locations —
the prototype's next two GBP screens. The Business Profile APIs also need
Google to approve the project before they return anything, which is why the
connection reads the account email through `userinfo.email`: a correctly
connected site would otherwise have nothing to show for it and read as
broken.

**Unverified:** no live handshake has run. There is no Google Cloud client
here to run one with, so the request shapes, the redirect URI and the
callback are as-specified rather than as-observed. First connection on a
real site is the test that matters.

## Step 7 · Business profiles and location mapping — done

Reading the places the connected Google account manages, and saying which
of them is which of ours.

**An eighth table, `google_locations`**, holding one row per location
Google reports plus the link to one of ours. The mapping lives on the
Google side because that is where the relationship is owned: a Google
location maps to at most one of ours, many are visible and never mapped,
and putting it here leaves the shape of `locations` — whose formatting is
asserted by a test — untouched. The profile columns are a **cache of
Google's answer**, not a second source of truth; nothing reads business
data from them. `FHINT_DB_VERSION` bumped to 0.2.0, without which the new
table never appears on an existing install.

**Shipped:**
- `App\Google\Client` — authenticated GET. A 401 is retried **exactly
  once** after forcing a refresh: Google can reject a token this site still
  believes in, and retrying more would loop against someone else's rate
  limit. A 403 is reported as "Google has to approve your Cloud project",
  because a correctly connected site gets nothing back until it does and
  would otherwise read as broken.
- `App\Google\Profiles` — walks both APIs (Account Management for
  accounts, Business Information for locations), paginates with a hard page
  cap, and flattens Google's shape into ours. The raw object is kept
  alongside: Google's shape changes faster than a schema should.
- `App\Google\GoogleLocationRepository` — upsert, map, unmap, truncate.
  **A sync never touches a mapping**; re-reading Google must not silently
  undo the operator's decision.
- `App\Google\Mapping` — the overview, and suggestions. Scoring is
  deliberately crude: a cleverer score invites trusting it, and the cost of
  a confident wrong answer is publishing one branch's details to another.
  Nothing is ever mapped automatically.
- Routes: `GET|POST /google/profiles`, `POST|DELETE /google/mapping`. The
  sync is a POST because it makes external requests and writes rows.
- Screens: Business profiles (a table with a "Read from Google" action and
  a "last read" stamp) and Location mapping (a chooser per location, with
  close matches marked).

**Two lifecycle rules worth keeping:** disconnecting clears the stored
profiles and their mappings, because they describe an account nobody is
signed in to any more; and deleting one of our locations releases its
mapping through a new `fhint_location_deleted` action, so a Google profile
is never left looking claimed by a row that no longer exists. The hook is
how `LocationRepository` avoids having to know the Google module exists.

**Verified:** `tests/Smoke/google-profiles.php` — 51 assertions covering
the 401-retry-once rule, the 403 and 429 messages, pagination across pages
and its hard stop, `readMask` being sent (the Business Information API
rejects a request without it), the flattening of addresses and metadata,
and the suggestion rules. **Mutation-tested**, six defects introduced and
all six caught: an uncapped 401 retry, a dropped `readMask`, ignoring
`nextPageToken`, suggesting already-mapped locations, dropping address
lines, and an uncapped suggestion list.

The whole flow was then driven in a browser against a stateful mock: empty
state, sync, link, the linked profile disappearing from the other
location's choices, **a re-sync preserving the mapping**, and unlink
putting the profile back in play.

**Two bugs caught by looking at it.** "Read 3 locations across 1 accounts"
— one format string cannot pluralise two numbers, so each half is counted
separately now. And `SectionCard` dropped its header action into the header
with no slot, stretching the button across the full width; the card already
had a `CardAction` slot that makes the header a two-column grid.

**Not covered: the repository SQL.** `GoogleLocationRepository` has never
run against MySQL, like every other repository here. The upsert-preserves-
mapping rule and the one-to-one release are expressed in SQL that no test
has executed — they are the first things to check once a database exists.

## Step 8 · Schema engine — done

The JSON-LD that tells search engines what the business is, where it is and
when it is open — built from `Nap`, cached, and published on `wp_head`.

**Shipped:**
- `App\Schema\Graph` — the document. A typed LocalBusiness node with a
  stable `@id`, PostalAddress, GeoCoordinates, opening hours and an
  OfferCatalog of active services. **Every value comes from `Nap`**;
  nothing here reads a repository for a name or holds its own copy, which
  is what keeps the markup identical to what the screens show.
  `from_parts()` takes the values as arguments, so the whole class runs
  without a database and the audit will be able to ask what a hypothetical
  change *would* publish.
- `App\Schema\Ownership` — the four modes and SEO plugin detection.
- `App\Schema\SchemaCache` — **invalidated by stamp, not by purge.** The
  entry carries the `fhint_data_changed_at` it was built from and a
  mismatch rebuilds. Every write already moves that stamp, so there is no
  list of places that must remember to clear a cache — the one that forgets
  is the one that serves a stale phone number for a week. Settings do not
  move the stamp, so `Settings::save()` now fires `fhint_settings_saved`
  and the cache listens.
- `Frontend\Schema` — the only part of the plugin on every public request,
  so it does as little as possible: read a cached array, encode, print.
- `GET /schema` and a Schema screen: the mode control (`schema_mode` was
  stored but had no UI until now), what is blocking publication, what would
  improve it, and the exact markup.

**The rule that matters most.** A day nobody configured is **omitted**;
publishing `00:00–00:00` for it would tell Google the business is shut then,
and that is a claim this plugin has no basis to make. A day explicitly
marked closed *is* published that way — there the operator did say so. A
temporarily closed location publishes no hours at all, and a permanently
closed one publishes nothing.

**Detection is three-valued, and `auto` defers only to certainty.** An SEO
plugin being active does not mean it publishes LocalBusiness: Yoast only
does with its Local SEO add-on, Rank Math only when configured as one. So
`emits_local_business` is `true`, `false` or `null`, and `auto` stands
aside only for `true`. Deferring to anything uncertain would leave many
sites silently publishing nothing — the worse failure, because it is
invisible. A `null` is surfaced to the operator instead.

**Verified:** `tests/Smoke/schema-graph.php` — 109 assertions, no database.
**Mutation-tested**, and one of the mutations was not caught at first:
removing the ownership guard from the output path changed nothing, because
the harness has no publishable record and the *data* guard was stopping
output either way. A guard nothing distinguishes is one that can be deleted
without any test noticing, so the context check was split into
`Schema::context_allows()` and covered on its own. The other nine — closed
days for unset days, publishing empty values, permanently closed,
temporarily closed hours, deferring to any SEO plugin, collapsing split
shifts, dropping `JSON_HEX_TAG`, printing an empty tag, ignoring the cache
stamp — were all caught.

**Escaping is tested, not assumed.** A stored name containing
`</script><img …>` would end the element early and turn structured data into
markup. `JSON_HEX_TAG` prevents it, and the test asserts the output contains
exactly one closing tag and that the value still decodes back intact —
escaped, not discarded.

**Bug caught in the browser:** the mode select showed `auto` rather than
"Automatic". Base UI's `SelectValue` renders the raw value unless given a
function, and every other select in this plugin happens to use values that
read as labels, so this was the first place it could show.

**Verified on a real page.** The front end of the Docker site publishes one
`application/ld+json` block built from its own database — `@type: Store`,
the address, geo and the week's hours. `wp_head` firing, the cache and the
graph from real repositories are all confirmed; see Step 9.

## Step 9 · Database verification — done

**The gate is closed.** Every claim in this file that was qualified with
"never run against a real database" has now been run against one:
`foundhunt_app` in Docker, real MySQL, real WordPress.

`tests/Integration/database.php` — **86 assertions, 0 failures**, and
re-runnable:

```bash
docker exec foundhunt_app php \
  /var/www/html/wp-content/plugins/found-hint/tests/Integration/database.php
```

**It does not touch the site's own data.** Every table name resolves through
`Tables::name()`, which reads `$wpdb->prefix` at call time, so the suite
swaps the prefix and gets its own eight tables against the same MySQL. They
are dropped at the end and the few `fhint_*` options the repositories stamp
are snapshotted and restored — verified afterwards: no leftover tables, the
site's business, location, services and hours untouched, and the front page
still publishing its JSON-LD.

**What it proves:**
- **dbDelta idempotency** — the check that cannot be done without a
  database and has the most expensive failure, since a definition dbDelta
  disagrees with re-issues the same `ALTER` on every request, invisibly,
  forever. Second and third runs both return an empty change set, and a
  failure prints exactly what dbDelta wanted to change.
- All eight tables install, and `Tables::missing()` is empty afterwards.
- Round trips: business (including a JSON column decoding back into an
  array, and `Ólafur's Café — 北京 ☕` surviving intact), locations
  (decimal precision on coordinates, booleans, timestamps), services with
  ordering, and the three-state opening hours — a split shift stored as two
  rows, an explicitly closed day stored closed, and **a day nobody
  configured having no rows at all**.
- Cascades: deleting a location removes its hours and releases its Google
  mapping through `fhint_location_deleted`; deleting the business removes
  its services.
- The Google mapping SQL, none of which had ever executed: mapping writes
  the link, **a re-sync updates the profile but leaves the mapping alone**,
  and mapping elsewhere releases the previous claim.
- `Nap`, `Graph` and `SchemaCache` built from real rows, including the
  cache rebuilding when the data stamp moves.
- REST over the real stack: read, create (201), a 400 on invalid input, and
  plan limits enforced where they actually live — a second location and a
  sixth service both refused with the documented codes and no row written.
- Capability denial: 401 logged out, **403 for a subscriber** — a different
  answer, as documented.

**Mutation-tested.** Changing `sort_order int(11)` to `integer` was caught
immediately, with dbDelta's own explanation printed. Writing
`PRIMARY KEY (id)` with one space was *not* caught here — and that is
correct: it causes no repeated `ALTER`. That rule belongs to the static
`schema-format` suite, which does catch it. The two checks are
complementary, and knowing which owns which rule is the point.

**A real bug this found.** `ServiceRepository::create()` derived no slug —
the name-to-slug rule lived only in the REST controller. Since the slug is
half of a unique key, any other caller (the setup wizard, an importer,
WP-CLI) would store an empty slug, and the *second* such service would
collide with the first and fail the insert, returning null. Moved into the
repository so every caller gets it. The failure was invisible in every
offline suite because nothing there had a unique index.

`Database::create_tables()` and each `Create*Table::up()` now **return**
dbDelta's change set, which is what made the idempotency check possible at
all.

## Step 10 · Audit engine — done

Twenty-two rules, weighted scoring, stored runs, a daily schedule, and
three automatic fixes. Run on the live site it scores **86 (good)**: 19
rules ran, 15 passed, 4 findings, 3 correctly skipped because Google is not
connected.

**Shipped:**
- `App\Audit\Rule` — the contract. **A rule is a pure function of the
  `Context` it is handed** and reads nothing for itself, which keeps a run
  to a fixed number of queries however many rules exist, makes the whole
  set testable without a database, and stops a rule from becoming a second
  source of truth for a phone number.
- `App\Audit\Context` — the site gathered once. Thirty rules each fetching
  the business and its hours is thirty times the queries and thirty chances
  to judge slightly different states of the same data mid-run.
- `App\Audit\Result` — **three outcomes, not two.** `skip()` means the
  rule had nothing to judge, and is removed from the denominator entirely.
- `App\Audit\Score` — weighted per category, **renormalised over the
  categories that actually ran**, with a breakdown whose `earned` values
  sum to the total.
- `App\Audit\Registry` — Free lists its rules, Pro appends to
  `fhint_audit_rules`. A missing class, a non-rule and a duplicate id are
  each dropped rather than allowed to break a run.
- `App\Audit\Runner`, `AuditRepository`, `API\Audits`, and a daily
  schedule in `Audit`.
- The SEO audit screen: score, category breakdown, findings with Fix and
  Ignore, and the passes listed so the denominator is visible.

**The decisions worth keeping:**
- **A skip is neither a pass nor a failure.** Counting it as a pass inflates
  a score nobody earned; counting it as a failure penalises a site for a
  feature it never opted into. Schema publishing switched off deliberately
  *skips*, and its category weight is redistributed.
- **A score is explainable.** The category earned values sum to the total,
  so 86 decomposes into where the missing 14 went. A number an operator
  cannot take apart is one they cannot act on.
- **Severity and weight are separate.** A missing logo is low severity but
  still costs a point; urgency is not the same as how much a score should
  move.
- **"Safe" fix is a hard line.** A fix qualifies only when the correct value
  is already known — the same address with `https://`, or the one location
  that exists becoming primary. With several locations and none primary the
  handler *refuses*, because choosing would be this plugin deciding which
  branch represents the business. There is deliberately no
  `business.set_phone`.
- Passes store no severity, so "3 critical" stays meaningful. Runs are
  written `running` first, so **a run that dies leaves a `failed` row**
  rather than looking like one nobody started.

**Verified:** `tests/Smoke/audit.php` — 162 assertions, no database, every
rule exercised through a context built from arrays. **Mutation-tested**,
six defects, all six caught: skips counted as passes, weights not
renormalised, duplicate rule ids admitted, a deliberately-disabled category
scored as failure, exact-match name comparison, and a pass storing a
severity. The storage, the counts matching the rows, staleness and
retention are covered by `tests/Integration/database.php` against real
MySQL.

**A bug the screen found.** The findings card says "most urgent first" and
the list was in rule-registration order. Sorting now happens in the
repository rather than the screen — a list that claims to be urgent-first
has to be urgent-first for the dashboard and for anything Pro adds too —
and the integration suite asserts it, with the assertion mutation-checked.

**Not built:** the dashboard score card, which is next and now has stored
figures to read.

## Step 11 · Dashboard score card — done

The Local SEO health score on the dashboard, beside setup progress as in
the prototype's top row.

**Built to the prototype's measured values** — a white card on a #d7d3d3
hairline with 22px padding, a 68px/800 score, a 13px/800 uppercase title,
a 12.5px/700 green delta, and a four-segment band bar filling up to the
band reached, in #c02718, #b26a00 and #157f4b over #eae7e7. Computed styles
were read back out of the running bundle and diffed against the prototype:
zero differences.

**Shipped:**
- `API\Dashboard` — `GET /dashboard`, read-only by construction. The
  integration suite counts audit rows before and after reading it, and
  asserts that `POST` has no route.
- `App\Audit\Trend` — pure, so every rule about what the card may claim
  is tested without a database.
- `AuditRepository::completed_runs()` and `open_counts()`.
- `ScoreCard` — score, band, trend, "Checked 12 minutes ago" in the site's
  language, a stale warning with a *Check again* button, and an empty state
  with *Run your first check*.

**Two things the prototype does not do, and this card must:**
- **It never claims more history than exists.** The prototype always reads
  "in the last 30 days". Here the comparison is with the newest run at
  least 30 days old; where none exists the card says "since" the date it
  actually compared against. One run shows "Your first check — no trend
  yet", never "+0".
- **An out-of-date score is shown with a warning**, never hidden and never
  re-measured behind the operator's back. The dashboard query refetches on
  every visit, because staleness depends on edits made on other screens.

Direction is carried in the words as well as the colour: a real minus sign,
"−12", not a red "12".

**Verified:** `tests/Smoke/dashboard.php` — 19 assertions, mutation-tested
with four defects, all caught (a single run reporting +0, always claiming
the full window, baseline taken as the oldest run instead of the newest a
window old, and trusting input order). `tests/Integration/database.php` —
now 117, covering the route against MySQL: the trend spanning a real
40-day-old run, ignored findings leaving the open count, per-severity
counts summing, logged-out denial, and no write method. Seven card states
were driven in a browser — rising, falling, flat, short history, first run,
stale, and no audit — including *Check again* actually running an audit and
refreshing the card, and the live site's real refusal (409, no business)
being shown.

**Caught while verifying:** the refusal's heading read "That did not save",
the error component's default — wrong, since nothing was being saved. It now
reads "The check did not run". A first attempt at testing that path also
appeared to show no error at all; the browser was running a cached copy of
the test page, so that result was discarded rather than acted on.

**Site note:** during this step the Docker site was reset with WP Reset
(`reset_count: 1`; WordPress's own tables recreated at 18:03:19, FoundHint's
at 18:03:30). Its business, locations, services and audit history are gone,
and WP Reset holds no snapshot. Nothing in this plugin or its test suites
can drop WordPress core tables — the integration suite only ever drops its
own `fhitest_` tables.

## Step 12 · Google Places lookup — done

Finding the business on Google Maps **without signing in to Google**, and
comparing what Google shows with what this site holds. Asked for as an
*import*; built as a comparison, because the terms were read first.

**Why it does not import.** The Google Maps Platform Terms of Service give,
as an example of prohibited scraping, §3.2.3(a)(iii): *"copy and save
business names, addresses, or user reviews"*; §3.2.3(b) forbids caching
anything the Service Specific Terms do not expressly allow. For the Places
API those allowances are two: the place id, indefinitely (General Service
Terms §3), and latitude/longitude for at most 30 days (§14.3). There is no
exception for a business's own listing. Importing through Places would put
every site using it in breach, with key suspension as the realistic cost.
The import that *is* permitted is the Business Profile API through OAuth
(steps 6–7), which reads the owner's own listing under different terms.

- **A ninth table, `place_links`**: place id, coordinates, their cache time.
  No column for a name, address, phone or hours — the table's shape *is*
  the compliance guarantee, and `tests/Integration/database.php` asserts
  the exact column list. `FHINT_DB_VERSION` is `0.3.0`.
- `App\Places\Retention` deletes coordinates 30 days after they were read,
  from a daily event **and** on every read of the state, because WP-Cron
  only runs when someone visits and the permission does not pause.
- `App\Places\Client` sends the key as `X-Goog-Api-Key`, never in a URL,
  with field masks that ask for no reviews and no photos. Google's 403s are
  split into billing, key restriction and API-not-enabled messages.
- `App\Places\Comparison` — phones compared as digits with the trunk zero
  and country code reconciled; websites ignoring scheme, `www.` and a
  trailing slash; addresses by street, town and postcode, leaving out
  country and region; hours day by day, keeping the three states.
- `API\Places` — `GET /places` (calls nobody), `POST|DELETE /places/key`,
  `POST /places/search`, `POST|DELETE /places/link`, `POST /places/live`.
  Every route that calls Google is a POST.
- The Google screen gains **Find your business on Google** as its first
  section, and the sidebar a *Find on Google* entry. Every Google value on
  screen sits above Google's required text attribution, "Google Maps",
  styled to their spec (12px, weight 400, `#5E5E5E`, untranslated, never
  wrapped). There is no button that copies Google's values into the
  business record, by design.

**Verified:** `tests/Smoke/places.php` — 88 assertions, mutation-tested
with sixteen defects, all caught (retention at 31 days, the cutoff's sign,
reviews in the field mask, the key in the query string, no trunk-zero
reconciliation, unknown days invented as closed, unconfigured days reported
as different, id-less candidates offered, an empty save wiping the key,
the hint showing the key's tail, `www.` significant, and four in the
address comparison). `tests/Integration/database.php` — now 163, covering
the table's columns, relinking, retention either side of the 30-day line
against real rows, the location-deleted cascade, the key never appearing
in a response, and search → link → live read end to end with Google
answered in-process — including that a live read reporting a different
phone leaves the stored phone untouched. `tests/Smoke/schema-format.php`
puts the new table under the same dbDelta formatting checks as the rest;
dbDelta is idempotent on the live site. Every screen state was driven in a
browser.

**Caught while verifying:** the address comparison first compared
formatted lines, so every British address came out "different" — this
plugin stores `GB` where Google writes `UK`. The stubbed unit fixture had
masked it; the end-to-end integration test exposed it. The "Different"
status was 4.24:1 against the card, under AA for 14px text; it now uses
the notice colour at 7.73:1. The candidate buttons all read "This is my
business", so each is now described by its own place for screen readers.

**Unverified:** no request has reached the real Places API — there is no
Maps Platform key on this site. Google recommends its **logo** as the
attribution "whenever possible", with the text form for limited space; the
text form is used until the official logo asset is added. At phone width
every FoundHint screen is squeezed by the app sidebar, which never
collapses — a layout problem that predates this step.

## Step 13 · Connect service, import, and removing Places — done

`Continue with Google` with **no client id or secret on the user's site**, an
import of the connected profile, and the removal of the Places lookup it made
redundant.

**The connect service.** Google will only return a browser to an address
registered in advance, and a client secret shipped in a plugin download is
not a secret — so one address holds the client for every install:
`foundhint.com/wp-json/fhint-connect/v1/…`, a separate plugin
(`/Users/adnan/sites/foundhint-connect-wp/`). It brokers the sign-in and
token refreshes and **stores no tokens**: the browser carries a one-time
handoff code, and the site collects the tokens server to server, proving it
started the sign-in with a secret the service only ever saw hashed. A
Node version of the same service exists at `/Users/adnan/sites/foundhint-connect/`
for hosts without WordPress.

- `App\Google\ConnectService` — the site's side: registers a sign-in, claims
  the tokens once, refreshes through the service.
- `Tokens` gained `source`, so a refresh goes back to whichever route issued
  the grant. The site's own client stays available under **Advanced**, for
  agencies that want their own project and as a fallback.
- `prompt=select_account consent`, so somebody with a personal and a business
  Google account can choose.

**Import.** `App\Google\Import` reads the mapped profile and shows both
sides; nothing is written until it is ticked. Empty fields are suggested,
filled ones are left alone — this plugin cannot know which of two values is
the newer. A site with **no location yet creates one from Google's address**,
which is the ordinary first run.

**Places removed.** It needed a Maps Platform API key with billing from every
user — exactly the friction this step removes — and the connected path does
the same job better and may actually import. Module, table, routes, screen
and 88 tests deleted; `Database::clear_legacy_places()` drops the table, the
key and the daily event on sites that ran 0.3.0. `FHINT_DB_VERSION` is
`0.4.0`.

**Verified against the real thing.** A live sign-in through foundhint.com
connected `foundhint.plugin@gmail.com`; the import read two real profiles and
filled a location. `tests/Smoke/google-import.php` — 72 assertions,
mutation-tested with eight defects, all caught.
`tests/Integration/database.php` — 132, including the import writing through
the real repositories. The connect plugin — 47 assertions against a stubbed
Google, seven security defects caught (tokens in a redirect, a reusable
handoff, a replayable sign-in, a foreign return address, a wrong secret
accepted, `http` for a remote site, a missing PKCE verifier).

**Caught by real data, not by tests:** two bugs the suites had blessed.
`Profiles::fetch_locations()` percent-encoded the account name into the path,
so Google answered 404 and the sync reported "0 locations" as success — the
old test had asserted the encoded form. And Google writes "open 24 hours" as
`openTime: {}` with `closeTime: {hours: 24}`; read literally that became
`24:00`, storage dropped it, and seven days read as "opens at midnight, never
closes". Both fixed, both now covered, and a sync that reads nothing at all
now reports the failure instead of an empty account.

**Unverified:** Google has approved project `1070959180491`, but the app is
still in Testing — only listed test users can connect until verification is
submitted and passed.

## Step 14 · Encrypting the stored tokens — done

Google's access and refresh tokens are encrypted in `wp_options`. A refresh
token is a live grant to somebody's Business Profile, and it outlives the
database it sits in — travelling into every backup, staging copy and support
export made from that site.

- `App\Core\Secrets` — libsodium `secretbox`, a random nonce per value, and
  a `fhintv1:` marker so ciphertext is distinguishable from a token stored
  before this existed. The key is derived with HKDF from `wp_salt(
  'secure_auth' )`, or from `FHINT_ENCRYPTION_KEY` when a site pins one.
- `Tokens` encrypts on every write and decrypts on read, so no caller knows.
  **Every** write path goes through one private method: `expire()` used to
  put a decrypted record straight back, which would have undone it.
- A value that cannot be decrypted — rotated salts, usually — reads as an
  empty string, so the site reads as disconnected and reconnecting is one
  click. Keeping an unreadable value would mean failing later at Google with
  nothing to explain it.
- `Installer::maybe_run_migrations()` rewrites what is already stored, once.

**What this does and does not protect.** It defends against a leaked
database: a dump, a backup on a shared drive, another plugin reading options.
It does not defend against a compromised server, because anything that can
read the tokens through this plugin can read them the same way. Documented on
the class rather than implied.

**Verified:** `tests/Smoke/secrets.php` — 35 assertions, mutation-tested with
six defects, all caught (a write path storing plain text, encryption skipped
on save, tampering accepted, a fixed nonce, pre-encryption tokens discarded,
and the upgrade never rewriting). On the live site the migration ran by
itself on the next admin load, a real sync returned two profiles, and a
forced refresh through the connect service succeeded with the encrypted
refresh token — still encrypted afterwards.

## Step 15 · REST URLs on plain permalinks — fixed

The Schema screen loaded nothing on this site, and the cause was a bug that
would have hit **every site with plain permalinks**, which is WordPress's
default until somebody changes it.

WordPress serves REST two ways: `…/wp-json/fhint/v1` with pretty permalinks,
and `…/index.php?rest_route=/fhint/v1` without. Two endpoints appended their
own query string to the path — ``/schema?location_id=0`` and
``/logs?mode=all`` — which on the second kind produces two `?`,
and WordPress answers 404. The screen showed empty panels with no error.

RTK Query's own `params` option does not help: it appends to the path
*before* the base URL is joined on, so it makes the same broken URL.
`store/api/baseApi.js` now exports `withQuery()`, which picks the separator
by looking at the REST base, and both endpoints use it.

**Verified on the running site:** `…/schema&location_id=0` and
`…/logs&mode=all` both answer 200, the Schema screen renders its markup, and
no hand-built query strings remain in the store.

## Step 16 · Importing everything — done

Four complaints from a real profile, all of them fair:

**An empty site could not import.** With no business record, the import
refused with "add your business name first" — the typing it exists to avoid.
Google's profile now becomes the business *and* the location on a first run.

**Locations were capped at one.** A business with branches is an ordinary
small business, so `Limits::defaults()` is now unlimited for locations and
services. Capping is still a filter, which is what a plan would use, and the
suites assert that a filtered cap is still enforced.

**Phone and social were not reaching their fields.** Phone was written only
to the location while the screens read the business's; it now goes to both,
except on a branch, where a second shop's number must not answer for the
first. Social links are not location fields at all — Google keeps them as
attributes — so the import makes a second call and maps `url_facebook` and
its siblings onto this plugin's networks.

**Services imported nothing.** Google holds a service twice over: the item on
the location carries only `serviceTypeId`, and the human name lives on the
category. Joining them is the whole job; without it an import would write
`job_type_id:it_consulting` onto somebody's website, so an item whose name
cannot be resolved is skipped rather than guessed.

Also now imported: Google's category as a schema.org type (a mapping table
with `LocalBusiness` as the honest fallback, filterable), and map
coordinates.

**One profile, one location.** Each Google profile keeps its own FoundHint
location and re-imports update it. Every field says which it changes —
"shared by all locations", "this location", "added to your services" —
because importing a branch's name would otherwise rename the business.

`App\Google\ImportMapper` holds the translation; `Import` does the reading,
deciding and writing.

**Caught while building:** the "Different here" badge compared *summaries*,
so "Already set" against "7 days with hours" read as a difference. Hours,
services, social links, the address and the business type now compare by
value, and the screen shows no false differences on a profile that is
already in step.

**Verified against the real account:** both profiles imported — two
locations, nine services, three social links, coordinates, and the business
type mapped from "Pet store". `tests/Smoke/google-import.php` — 73
assertions; `tests/Integration/database.php` — 159, including an import into
an empty site and a second profile becoming a second branch. Six deliberate
defects were caught (social ignored, services unresolved, every category
falling back, a branch overwriting the business phone, an empty site
refusing, and every profile sharing one location).

**Not ours:** Google itself returns "It consulting" for
`job_type_id:it_consulting`, and the import keeps names verbatim.

## Step 17 · WordPress.org readiness — done

A submission pass over the whole plugin: standards, security, escaping, text
domain, readme and packaging.

**The packaging was the serious one.** `vendor/` holds 18 MB of PHP_CodeSniffer
and WPCS, the build did not exclude it, and the plugin autoloads through
Composer at runtime — so the zip would have shipped the development toolchain
and been refused. The build now excludes `vendor/` and installs a production
autoloader into the package (`--no-dev --classmap-authoritative`), which was
then *proved* to resolve the plugin's classes rather than assumed. 18 MB of
dev tooling became a 92 KB autoloader; the zip is 567 KB.

Two more packaging defects, both of which break installation or review:

- **The zip had no top-level folder.** WordPress unpacks a plugin zip straight
  into `wp-content/plugins`, so a flat archive scatters the plugin across that
  directory. Now nested under `found-hint/`.
- `.DS_Store` and `.npmrc` were being carried in, because `*.DS_Store` does
  not match a dotfile at the root.

Also excluded now: `src/`, `tests/`, `docs/`, every tooling config, and
`CLAUDE.md`.

**Translations never worked in the admin app.** Every string in the React
bundle goes through `__()`, but without `wp_set_script_translations()`
WordPress has no way to know which script carries which text domain, so a
translation file would be loaded for nobody and the UI would stay English in
every language, silently. Registered, and `languages/found-hint.pot` is now
generated by `npm run i18n` — 617 strings, **none using the wrong text
domain**, which that script checks and fails on.

**readme.txt**, with the section WordPress.org cares about most for this
plugin: **External services**. Both are disclosed — Google's Business Profile
APIs, and the FoundHint Connect sign-in service — saying what is sent, when,
what is *not* sent (business data never reaches foundhint.com), and linking
each one's terms and privacy policy. `Tested up to` is the version everything
here was actually verified on.

**LICENSE** (GPL-2.0) added, and the vendored `libs/assets.php`
(kucrut/vite-for-wp, GPL-2.0-or-later) gained the direct-access guard every
other file in the plugin has, with its provenance written above it.

**Audited and found clean:** every PHP file guards against direct access; no
`eval`, `extract`, `unserialize` or shell functions; the one
`file_get_contents` reads a fixed plugin asset; JSON-LD is encoded with
`JSON_HEX_TAG`; `uninstall.php` checks `WP_UNINSTALL_PLUGIN`; every REST route
has a real capability check and validated arguments (351 assertions);
superglobals are read only in the OAuth callback, each one unslashed and
sanitised. PHPCS (WordPress-Extra + PHPCompatibilityWP) passes across 97
files.

**FoundHint Connect** gained its own `phpcs.xml.dist` and passes it.

**Still for the author, not the code:** screenshots (WordPress.org keeps those
in the SVN `assets/` directory, not in the zip), a wordpress.org account named
as `Contributors`, and the plugin-directory submission itself.

## Step 18 — Submission, and the reviews feature

**The directory submission.** The slug is `foundhint-local-seo`, and because
WordPress.org requires the text domain to equal the slug, `found-hint` was
renamed across 143 occurrences in 40 PHP files and 653 in 33 JavaScript ones,
with `languages/foundhint-local-seo.pot` regenerated (618 strings, none on
another domain — the generator fails if there are). Plugin URI and Author URI
were split (`/local-seo/` and `/about/`), the readme's policy links point at
the live pages, and the Vite dev preamble's URL is escaped for its JavaScript
context with `wp_json_encode( ..., JSON_HEX_TAG | ... )` after the review team
flagged it. Verified with WordPress.org's own Plugin Check against the built
zip: **0 errors**, 47 warnings, all either table names from `fhint_table()`
or vite-for-wp's own hook names. Ownership was proved by TXT record on
foundhint.com.

**Reviews.** A new `wp_fhint_reviews` table (DB version 0.5.0, dbDelta
idempotent), `App\Review\` holding the mapper, the repository, the sync and
the one shared rule, three REST routes, and a screen.

Reviews are read **on demand and never on a render path**; the screen, the
figures and anything downstream read stored rows. They are shown in the admin
and deliberately **not published to the front end** — review content belongs
to its author and to Google, and republishing it as the site's own structured
data is not a decision this plugin makes for an owner.

Three things the tests pin down, each proved by breaking the code and
watching them fail: `STAR_RATING_UNSPECIFIED` is 0 and is **left out of the
average** rather than counted as zero stars; an anonymous reviewer keeps
**no name and no photo**, even when Google sends them; and a whitespace-only
reply still counts as unanswered. A sync **upserts on Google's review id**
and prunes what Google no longer returns.

One thing worth recording about the test pass: the "unrated is excluded"
rule was first written twice — once in SQL, once in PHP — and *neither*
mutation could make a test fail, because each guard covered for the other.
The duplicate was removed so the rule lives in one place and can be proved.
Two guards for one rule read as safety and are the opposite.

**Verified live.** 13 real reviews across two locations. Reviews needed the
**legacy My Business API** enabled on the project — a third service beyond
Account Management and Business Information — which Google reported as
`SERVICE_DISABLED` until it was switched on. The refusal surfaced as an
error rather than "0 reviews read", which is the trap the profile sync fell
into once; an owner shown a zero would conclude nobody had reviewed them.

The strongest check is that our figures match Google's own: per location,
Google reported `averageRating` of 5 and 4.5999999046326 against our 5 and
4.6, over counts of 2 and 11. Dates, ratings and anonymity were clean across
all 13 rows — no row missing a date or a rating, and no anonymous reviewer
carrying a name.

**One bug the tests did not catch, and now do.** The controller returned its
payload at the top level instead of inside the documented `{data, meta}`
envelope. Every route test passed — they assert registration, capabilities
and argument validation — and the screen simply rendered "No Google
locations yet" against a 200 that held the locations. It was found by
opening the page in a browser, which is why that step is not optional. The
integration suite now asserts the envelope on these routes, and dropping it
again fails three checks.

## Step 19 — Google category search

`GET /fhint/v1/google/categories` searches Google's Business Profile
categories, and a business now stores a category as **Google's id with
Google's name beside it** — the id is what a push sends.

**The list ships with the plugin** rather than being fetched:
`includes/App/Google/data/google-categories.json`, 4,053 categories, built by
`npm run categories:update` from
github.com/lobstrio/google-business-categories. Choosing a category is one of
the first things a new site does, usually before Google is connected, and a
search box that needs an approved API connection to show its first suggestion
does not work. Nothing is downloaded by the site at runtime.

Searching is in memory (about 2 ms): an exact name, then a prefix, then a
later word starting with it, then anything containing it, then a match found
only through another wording, which says so in `matched`.

**Saving is validated on the server against the same list**, in
`Business::sanitize()` and `Business::validate()`: the name is taken from the
list and never from the request; an unknown id is refused; additional
categories are stored as `{ id, name }` pairs, capped at Google's 9, without
repeats and without the primary one. The plain text field on the current
Business screen keeps working — a name Google uses is tied to its id, and a
freehand one clears the id so a stale one cannot survive a rename.

Proved by `tests/Smoke/google-categories.php` (60 checks, 11 deliberate
defects, all caught) and through REST and MySQL in the integration suite.

**Three things about the data, found by looking rather than by reading its
README.** It claims 1,196 categories with more than one name; 1,187 of those
"variants" merely repeat the main name, so only 9 carry a real alternative
("Physician" for Doctor). Two different categories are both called "Swimming
pool", which is why a client must key on `id` and show `bucket`. And the
repository has **no licence file** — its README says "Free to use", which is
not a licence. It is credited in `readme.txt`; before a release, either get
that in writing or replace the file with Google's own `categories.list`,
which the approved project can call and `fhint_google_reference` was built
to cache.

**Not built:** the chooser on the Business screen still is a plain text
field, and the Google import does not yet set `primary_category_id`.

## Step 20 — The profile: read whole, saved a section at a time

`GET /fhint/v1/profile` returns the Business Profile screen as one document —
`info`, `address`, `hours`, `social`, `attributes`, `services`, `media` — and
`PATCH /fhint/v1/profile` saves one section, `{ section, fields }`, answering
with that section as it now reads. Saving stores to this site only; nothing
on the route contacts Google.

**It owns no rules.** `App\Profile\Profile` dispatches to one class per
section, and each delegates to the entity that already validates that data —
`Business`, `Location`, `OpeningHours`, `Service`. A value saved here and the
same value saved through `/business` or the setup wizard pass through one set
of rules.

What is new underneath it:

- **Description rules**, in `Business::validate()` so every route gets them:
  750 characters at most, and no web address. Both are things Google refuses
  at the push, long after the owner has moved on. The link check leaves out
  two-letter country endings on purpose — "open late.in an emergency" is a
  missing space, not a domain.
- **Special hours** (`SpecialHours`, `SpecialHoursRepository`). The period
  rules are the weekly ones, reached by lending each date a weekday and
  calling `OpeningHours::validate()`, rather than written a second time.
- **Attribute values** (`LocationAttributes`, `LocationAttributeRepository`).
  `null` withdraws an answer, which is not `false`; every value written is
  marked dirty for the push to come.
- **Description history**, appended when the wording changes and not when it
  is merely saved.
- **Services as one ordered list**: an entry with an id is updated, one
  without is created, one left out is removed — the same contract Google's own
  service list has. Everything is validated before anything is written.
- **The address locks** once the location is mapped to a Google listing.

**Three things found by testing rather than by reading.**

Saving hours through the new route did not mark the data as changed. On
`/locations` the location update beside the hours does that; here there is no
such update, so the cached schema would have gone on publishing the old
opening hours. `Hours::save()` stamps it, and a check proves it.

Deleting a location left its special hours, attribute answers and photo
records behind, and deleting the business left its description history. There
are no foreign keys, so nothing would ever have removed them. The cascades
now cover all four, with a check each.

One deliberate defect survived the first run: sending only the week wiped the
special days, and no check noticed, because only the reverse had been tested.
There is now a check for each direction.

Proved by `tests/Smoke/profile.php` (52 checks) and 67 more through REST and
MySQL; 19 deliberate defects, all caught.

**Decided for the push, not built:** one click, but not one request. A
streamed response is held back by too many hosts and proxies to be relied on,
so publishing will be a *plan* request that returns the steps, then one
request per step, each answering with its own result. Recorded in
`docs/PROFILE-DATA-MODEL.md`.

**Not built:** the screen itself, the push, photos, and Google's reference
lists — so `attributes.definitions` and `services.google_types` are empty and
attribute ids are checked for shape only.

## Step 21 — Planning a publish to Google

`POST /fhint/v1/profile/publish/plan` compares this site's profile with the
mapped Google listing and answers with the **steps** a publish would take —
each naming its fields, from what, to what — without sending anything.
`App\Google\Push\GoogleFormat` converts stored data into Google's shapes,
`Plan` compares, `Publisher` reads Google and gathers both sides.

**A plan never clears.** Google erases a field named in the update mask with
no value, and this site cannot tell "never typed here" from "removed on
purpose", so a field it has nothing for goes under `skipped` with the value
Google shows, never into the mask. The same caution runs through the rest: an
unfilled weekday keeps Google's hours, extra categories and extra phone
numbers Google holds are sent back rather than dropped, and only attribute
answers changed here are named.

**Every comparison is made on Google's shape, by one function, on both
sides** — the stored value is first converted into what it would send. That is
what stops a plan reporting a change where there is none; hour 24 today and
hour 0 tomorrow, a number with and without its country code, a link with and
without `www`, all compare equal.

**Checked against a real listing**, read-only. The shapes it returned are the
fixtures: times as objects, categories as `categories/gcid:…`, service types
listed under the category, `metadata.canModifyServiceList`, and the CID inside
`metadata.mapsUri`. Its attribute list has `url_twitter` and no `url_x`, and
**no Yelp attribute** — so X maps to twitter and a Yelp link stays on this
site, both corrections to what had been assumed. A site freshly imported from
that listing plans zero steps.

**A defect in the import, found by the plan.** A service imported from Google
kept its name and lost how Google holds it, so a publish would have replaced
one of Google's own structured services with a free-form copy of the same
name. `ImportMapper` now records `google_item_type` and
`google_service_type_id`, and reads the price from the service item, where
Google documents it.

**A mistake worth recording.** To show a plan with real steps, trial edits
were made on the development site inside a database transaction, to be rolled
back. They were not rolled back: the hours and attribute repositories open
their own transactions, and in MySQL starting a transaction commits the one
already open. The data was restored from the listing and verified by planning
again. An outer transaction is not a sandbox for code that manages its own.

Proved by `tests/Smoke/publish-plan.php` (71 checks), five more in the import
suite and 14 through REST against a stand-in for Google; 22 deliberate
defects, all caught — one only after a check was added for the form actually
sent, since two spellings of midnight compared equal by design.

**Not built:** the step request that performs a publish; photos; attribute
definitions (fetched, shape known, not yet stored).

## Step 22 — Running a publish step

`POST /fhint/v1/profile/publish/step` runs one step of a plan: the only route
in the plugin that changes anything on Google. `Client::patch()` is the one
write the HTTP client knows.

**What reaches Google is only ever what the plan showed.** The step is planned
again before it is sent, from a fresh read of the one resource it touches, and
the fingerprint the caller brings must match. An edit in another tab, or in
Google's own dashboard, between reading the plan and pressing publish makes the
fingerprints differ, and nothing is sent.

**A refused value points at its field.** Google's message for a bad value is
"Request contains an invalid argument"; its error details carry the reason and
the field (`PROFILE_DESCRIPTION_CONTAINS_URL` on `profile.description`). Those
become the usual `fields` shape with `google.*` codes, so the message lands on
the input exactly as a local validation error would.

A real step records `pushed_at` on the listing (database version 0.8.0) and
clears the changed flag on exactly the attribute answers it sent. A
validate-only step records nothing.

**Checked against the real listing in Google's validate-only mode**, which
checks a request and saves nothing — confirmed by reading the listing back
after every batch and finding it identical. Every shape the plugin builds was
accepted: hour 24 for midnight, a shift past midnight, an all-day day, special
hours, a category as a resource name, both phone formats, and services with
the price on the item. A seven-field step built by the plan's own code was
accepted in one request. Google's refusals confirmed two rules already
enforced here — no link in a description, and exactly 750 characters.

Three things learned from it: Google refuses a website on a domain that does
not exist (`INVALID_URL`), which no local check can know; a quick run of
edits is refused without detail, so steps must stay sequential; and a
stand-in for Google that answers every request will silently replace a
refusal returned by a filter that ran before it — the first version of the
refusal check passed for that reason and proved nothing.

**No real write has been made to a live listing.** The step is proved against
a stand-in (36 checks, 13 deliberate defects, all caught) and by validate-only
calls; the first real publish is still to be done, on a listing the owner
names.

## Pending

Everything in the Free plan's first cut is built. What remains is the
prototype's work that has no engine yet:

1. **Landing pages**, **ranking grid**, **performance** and
   **recommendations** — each needs its engine before any screen.
2. **Replying to a review from the admin**, and **Google posts** — the first
   writes back to a surface the public sees, so each needs a dry run and a
   failure path before it ships.
3. **Google performance** — the same connection, needing its API enabled.


## Step 23 — Business profile screen

`src/admin/pages/profile/` is the Business screen now (`#/business`): seven
collapsible sections over `GET /profile`, saved with one `PATCH /profile` per
changed section from a single save bar at the foot of the page. No section has
its own Save button; each header carries its state instead. The Business
sidebar entry has no sub-items. The older form survives at
`#/business/details` for the fields only the site's markup uses (legal name,
business type, email, logo, price range, founding date).

"Send to Google" opens a dialog that plans first (sends nothing), then runs
one step request at a time and reports each.

Drawn in the design but not built, because nothing stands behind them yet:
the AI description writer, category suggestions, the live map, booking /
ordering / texting / WhatsApp links and the wider directory list, Google's
attribute menu (`definitions` is still empty), structured service types, CSV
import, and photo upload.

## Step 24 — Profile header and location switching

Every profile route takes `location_id` (0 or absent = the primary location);
`Profile::select()` is called first by each route, so the choice never carries
from one request to the next. `GET /profile` `meta` gained `location`,
`locations` and `reviews`. A publish now compares the chosen location with
its own listing.

The screen's header (`pages/profile/components/ProfileHeader.jsx`) shows the
business and location, the listing's rating, "Switch location" when there is
more than one, and "View on Google"; the choice lives in the address as
`#/business?location=ID`. Not drawn: the notification bell, the account
avatar, and "Upgrade to Pro" (there is no Pro page to send anyone to yet).

## Step 25 — What only Google can supply

- **Categories import.** `categories` is a field on the Google import: the
  main and extra categories arrive with Google's ids. From the main
  location's listing only — a branch does not re-categorise the business.
- **The listing's Maps id** is read from `metadata.mapsUri` on a profile sync
  and on a refresh; it was never being filled in.
- **`POST /profile/google/refresh`** (`App\Profile\GoogleRefresh`) reads the
  attributes Google offers the listing (`App\Google\AttributeCatalog`, stored
  in `fhint_google_reference` under the listing's name), the answers it
  holds, and its photos (`App\Media\MediaSync`). The screen runs it once on
  first opening a mapped listing, then on request.
- **Photos** can be chosen (`POST /profile/media`), sent one at a time
  (`…/{id}/publish`: start upload, bytes, create) and taken back while still
  waiting. `Client` gained `post()` and `upload()`.
- **The Attributes section** is drawn from Google's list: tick boxes, single
  and multiple choices. Attribute answers already went to Google as step two
  of "Send to Google".
- **The address map** is Leaflet (bundled) over OpenStreetMap tiles, declared
  in `readme.txt`.

Not built: removing a photo from Google, customer photos, videos. No photo
has been sent to a real listing from here — the upload is proved against a
stand-in for Google in `tests/Integration/database.php`.

## Step 26 — Categories follow the location

Two Google listings under one account can be two kinds of business, and with
categories kept only on the business, saving either overwrote the other.
`fhint_locations` gained `primary_category`, `primary_category_id` and
`secondary_categories` (DB 0.9.0); `App\Location\LocationCategories` resolves
location first, business second, the way contact details already do. The
primary location's categories remain the business's. The profile, the Google
import and the publish plan all read through it.

`Installer::check_update()` now also re-runs dbDelta when the stored
`fhint_db_version` differs from `FHINT_DB_VERSION`. Before this a column added
without a plugin version bump never reached an existing install.

## Step 27 — Switching location reads Google

Switching location on the profile now runs `POST /profile/google/refresh` for
the location arrived at, as well as on first opening a mapped listing. The
refresh also **fills in categories where a location has none** (never
replaces one), so a second listing shows its own category instead of the
first one's. `meta.refresh.categories` says whether it did.

## Step 28 — Service popup and Google's ready-made services

The service form (`pages/profile/components/ServiceDialog.jsx`) follows the
design: a Custom name / Google service switch, joined currency and price,
counters, a "Show on Google" switch and a fixed footer. The Google service
list is the listing's own — `categories.*.serviceTypes`, stored by the refresh
as `service_type` rows in `fhint_google_reference` and returned as
`data.services.google_types` (`{ id, label, category }`). A service saved from
that list is `google_item_type: structured` with its `google_service_type_id`,
which is what a publish already sends as a `structuredServiceItem`.

Not built: "Write it for me" (no text generation behind it).

## Step 29 — Guided import after connecting Google

A first successful Google sign-in now lands on `#/setup/google`
(`Connection::landing_route()`), not the Google screen. That screen
(`src/admin/pages/setup/google.jsx`) picks the listing and runs the import in
six steps — `Import::STEPS`, `POST /google/import/step`, one request each —
then opens the Business Profile. The first step reads Google and the rest
reuse that read from a two-minute transient. "I'll do this later" goes to the
Business Profile without importing.

## Step 30 — Front-end guide for the import and the profile

`docs/frontend/`: every route the guided import and the
Business Profile screen use, with real request and response shapes, the
per-section save rules, error codes, and the rules that are easy to get wrong.

## Step 31 — `docs/frontend/`

Two front-end guides, each standalone: `docs/frontend/setup-widget.md` (the
Google sign-in and six-step import) and `docs/frontend/business-profile.md`
(the profile screen). Every endpoint is given with its method, a request
sample, a response sample and its errors. `docs/SETUP-WIZARD-API.md` was
folded into the first.

## Step 32 — Switching to listings not yet imported

`GET /profile` `meta.listings` lists every listing on the Google account. The
switcher shows when there is more than one location-or-listing, so an account
with two listings can switch before the second is imported. Choosing an
unimported listing calls `POST /profile/listing` (`App\Profile\ListingOpener`),
which creates a new location, links it, and imports only location-level
fields — the business's shared name, description, social links and services
are left alone.

## Step 33 — Name, description, phone and website per location

`fhint_locations` gained `business_name` and `description`
(`fhint_description_history` gained `location_id`; DB 0.10.0).
`App\Location\LocationDetails` resolves name, description, phone and website
location first, business second, field by field — the rule categories already
follow. The primary location's values are the business's. The profile save,
the Google import (`write_location` for a non-primary location), the listing
opener, the publish plan and the refresh (fills an empty name or description)
all go through it. Social links and services are still shared.

## Step 34 — Social links and services per location

`fhint_locations.social_profiles` (NULL = use the business's; once set, the
whole set is the location's) and `fhint_services.location_id` (0 = the
business's own list, shown by the primary location), DB 0.11.0. Service slugs
are unique per list: the unique key is now `(business_id, location_id, slug)`,
and `Installer` drops the old `business_slug` key once. A non-primary location
has its own service list from the start. The profile, import, listing opener,
publish plan and refresh (fills a location's links when it has none) all go
through `LocationDetails::social()` / `services_list()`. Deleting a location
deletes its own services. The schema output, audit, dashboard and `/services`
still read the business's own list.

## Step 35 — Structured data per location

The front end now prints `Graph::build_site()` (cached as `SchemaCache::site()`):
one LocalBusiness per publishable location, each from its own `Nap`
(name, description, links and type now resolve per location) and its own
service list. The primary keeps `#localbusiness` / `#services`; others are
`#localbusiness-{id}` / `#services-{id}`. Branches without a name of their own
carry `parentOrganization`. Unpublishable locations are skipped individually.
`fhint_schema_locations` filters which locations a page prints. The admin
preview (`GET /schema`) and the audit still look at one location at a time;
the audit now reads that location's own services.

## Step 36 — Locations and Services screens removed

Both are tabs of the Business profile now, so their sidebar rows and screens
(`pages/locations`, `pages/services`) are gone. `#/locations`,
`#/locations/{id}` and `#/services` redirect to `#/business` with `?tab=` (and
`?location=`), which `ProfileTabs` reads as the tab to open. The dashboard's
links point at the tabs. The `/locations` and `/services` REST routes stay —
the dashboard, the plan line and the setup wizard still read them. The
opening-hours editor the setup wizard uses moved to `pages/setup/components/`.

## Step 37 — Reviews follow the selected location

The Reviews screen shows one location's reviews, never every location's: it
opens on the location last chosen in the Business profile's switcher (kept in
this browser by `src/admin/lib/selectedLocation.js`), else the main
location's listing. "All locations" is gone, and **Read from Google** reads
only the listing on screen. Choosing a listing on Reviews also becomes the
Business profile's location. `/reviews/state` `locations[]` now carries each
listing's `location_id`.

## Step 38 — Audit and schema screens per location

`GET /audits` takes `location_id` and answers that location's latest run and
history (`AuditRepository::latest()` / `history()` take location ids;
`ids_for()` folds location-0 runs into the primary's). `GET /schema` refuses
an unknown location. Both screens carry a `LocationPicker`
(`src/admin/components/`) backed by `useSelectedLocation()`, which shares the
remembered location with the Business profile and Reviews. Running the audit
audits the location on screen. The dashboard stays on the primary location.

## Step 39 — Dashboard per location

`GET /dashboard` takes `location_id`; a named location shows only its own
audit, the primary falls back to any. The screen has the shared
`LocationPicker`; its setup checklist and services count come from that
location's `GET /profile`. The Google card, the Business completeness and the
Locations count stay site-wide. `useSelectedLocation()` now returns `ready`,
and the dashboard, audit and schema screens wait for it, so the main
location's figures are never fetched and shown for a moment first.

## Step 40 — One location bar on every screen

The Business page's header (name, logo, rating, **Switch location**) moved to
`components/location-bar/` and is rendered once by the root layout, above
every screen except setup. The selection lives in a
`SelectedLocationProvider` context, so switching in the bar moves the
Dashboard, Business, Reviews, Audit and Schema screens together; the
per-screen `LocationPicker` is gone. The Business page registers a guard
that confirms before a switch discards unsaved edits. The logo square shows
the listing's Google logo, or two capital initials when there is none.

## Step 41 — Replying to reviews

Each review on the Reviews screen can be answered from here: **Reply** opens
a box, **Post on Google** sends it, and an existing reply has **Edit** and
**Delete** (which asks first). `PUT /reviews/{review_id}/reply` posts or
replaces the reply, `DELETE` removes it — `App\Review\ReviewReply`, through
new `Client::put()` / `Client::delete()` on Google's v4 reply endpoint.

The stored reply changes only after Google accepts, so the screen never
shows a reply the public cannot see. The reply is plain text, at most 4,096
**bytes** (Google's measure, so Bengali or emoji count more than one each),
checked on the server with per-field codes `review.reply.required` /
`review.reply.too_long` and counted down live in the box. Deleting a reply
Google no longer has succeeds and clears the stale copy. Smoke
(`reviews.php`) covers the validation and the request Google receives;
`database.php` covers the full save/refuse/delete paths and the routes with
Google answered in-process.

## Step 42 — Google is required

With no Google account linked (`Connection::is_linked()`, i.e. tokens stored;
"needs reconnect" counts as linked):

- **Nothing is shown.** `GET /profile` returns every section in its usual
  shape with the values emptied (`Profile::blank()`), so stored details never
  reach the browser; `meta.google.linked` is `false`. Nothing is deleted —
  linking again brings it all back.
- **Nothing can be changed.** The 16 routes that write business details use
  `AbstractController::google_write_check()` and answer
  `409 fhint_google_required`. The Business tabs and the details form sit in
  a disabled `<fieldset>` under a Connect Google prompt (`GoogleRequired`);
  the top location bar is hidden.
- **No skipping setup.** The dashboard is the Get Started introduction
  whenever no account is linked, without "Skip to dashboard"; Option B's
  "Fill in my business details" link (a dead end now) is gone. The old
  `#/setup` wizard's skip button is removed too.

`rest-routes.php` proves every write route is guarded and every read is not;
`database.php` proves the empty read, the refused writes and that the data
survives.

## Step 43 — Google Maps on the Address tab

The address map is now Google's own embed (`google.com/maps?q=…&output=embed`,
no API key) in place of Leaflet and OpenStreetMap tiles; `leaflet` is removed
from the bundle (about 140 KB). It centres on the location's coordinates
when it has them; Google does not always send a pin (FoundHint's listing has
none), so without one it searches for the business by **name and address**,
which finds the listing itself. "Open in Maps" follows the same rule. The
frame sends no referrer. Declared in `readme.txt` under External services.

## Step 44 — Opening date

The Info tab has **Opening date**, a month field. Google keeps it per
listing as `openInfo.openingDate` (`{ year, month, day }`, day optional) and
shows "Opened March 2014"; this plugin keeps it **to the month**
(`App\Business\OpeningDate`): stored on the first of the month, shown as
`YYYY-MM`, sent as year + month with no day, compared by month so a day
Google holds is never "changed". Up to one year ahead, as Google allows.

- **Stored** per location like name/phone/website: the main location's is
  the business's existing `founding_date`; any other location has the new
  `locations.opening_date` (DB 0.12.0), NULL = the business's
  (`LocationDetails::BUSINESS_KEYS` maps the name).
- **Read** by the import's `identity` step and by opening a listing
  (`openInfo` added to the read masks), and by *Refresh from Google* — only
  into an empty date, primary location included.
- **Sent** by *Send to Google*: the plan names only `openInfo.openingDate`,
  so the open/closed status is never touched; no date here is skipped,
  never a clear.

On the live listings Google holds a date only for the pet shop (11 Oct 2025 →
2025-10); FoundHint's listing has none.

## Step 45 — Additional phone numbers

The Info tab lists **Additional phone numbers** under the main one: up to
two, one box each with a remove button, "+ Add a phone number", and an
"x of 2 used" count (`info/AdditionalPhonesField.jsx`). Google keeps them as
`phoneNumbers.additionalPhones` beside `primaryPhone`.

- **Rules** (`App\Business\AdditionalPhones`): blanks and repeats dropped,
  comparing numbers the way a publish does (`GoogleFormat::same_phone`, so
  "+1 512 555 0199" repeats "(512) 555-0199"); at most two
  (`business.additional_phones.too_many`); each a phone
  (`business.phone.invalid` on `additional_phones.N`) and not the main
  number again (`business.additional_phones.same_as_main`). A list that is
  too long is refused, never cut.
- **Stored** like the social links: the business's new `additional_phones`
  (JSON) for the main location; a location's own `additional_phones`, NULL
  = the business's, a list (even empty) = its own (DB 0.13.0). Also
  accepted by `/business`.
- **Read** by the import's `contact` step, opening a listing, and *Refresh
  from Google* — only when nothing is held here.
- **Sent** with the main number: `phoneNumbers` is one field to Google, so
  the plan sends both sides in one mask entry, each side keeping Google's
  value when only the other changed; none here is skipped, never a clear.

Neither live listing has extra numbers on Google yet.

## Step 46 — Booking

A **Booking** tab after Social Links with three options — Google's *Book*
and *Chat* buttons, all link attributes on the listing:

| Option | Google attribute | Sent as |
|---|---|---|
| Book an appointment link | `url_appointment` | the link |
| Texting number | `url_text_messaging` | `sms:+8801712345678` |
| WhatsApp link | `url_whatsapp` | `https://wa.me/…` |

Formats from Google's own guide
(developers.google.com/my-business/content/whatsapp-text).

- **Rules** (`App\Business\BookingLinks`): links must be http(s) with a real
  host; the texting number is stored international (`+` and 8–15 digits);
  WhatsApp must point at wa.me / whatsapp.com. Text that is not a link is
  kept as typed and refused — `esc_url_raw()` would otherwise turn "not a
  link" into a valid-looking `http://not%20a%20link`.
- **Stored** like the social links: `booking_links` JSON on the business and
  on a location (NULL = the business's), DB 0.14.0. New profile section
  `booking`, between `social` and `attributes`.
- **Offered per listing.** Google does not give every listing all three
  (the pet shop has no appointment link). `AttributeCatalog::offers()`
  reads the stored menu; the screen notes a field Google does not offer,
  and the publish plan skips it (`not_on_google`) rather than send a
  request Google would refuse. An unread menu holds nothing back.
- **Read** by the import's `contact` step, opening a listing and *Refresh
  from Google* (only when none are held here); **sent** in the attributes
  step, each link its own attribute.
- **Texting number UI**: a country code picker (235 countries, names from
  `Intl.DisplayNames` in the admin's language, starting on the location's
  country) and the number. A national number drops its trunk 0 (except on
  Italy's plan); one written with + or 00 is taken whole.

Neither live listing has booking links on Google yet.

## Step 47 — Booking moved into Social Links

The booking links are no longer a tab of their own: the Social Links tab has
a **Booking and messaging** group between "Shown on your Google profile" and
"Directories and review sites", drawn as the same cards (icon, name, status
tag, input). `LinkCard` grew optional `meta`, `icon`, `stateOf`,
`badMessage`, `note` and a `children` render for the texting number's
country-code picker; `social/BookingCards.jsx` holds the three. The WhatsApp
card uses the Simple Icons WhatsApp mark.

Server side the `booking` profile section is gone; `social` reads
`booking_links`, `booking_offered` and `country` and saves `booking_links`
and/or `social_profiles`, checking both before writing either. The client
model is `{ profiles, booking }` and sends only the part that changed, so a
new Facebook link never gives a branch its own booking set by accident.

## Step 48 — Country codes on every phone number

The main phone number and each additional number now use the same control
as the booking texting number: a country picker and the number. It is one
shared component, `components/PhoneNumberInput.jsx` (BookingCards' private
copy is gone), with `info/PhoneField.jsx` laying out the main number and
`AdditionalPhonesField` using it per row. A number edited there comes out
international (`+8801518984873`); a stored national number (Google's
`01518-984873`) is shown under the location's country — `info.country` is
new in the Info read — and left untouched until edited, so opening the form
changes nothing. No server rule changed: international numbers already pass
`Validator::is_phone`, and "same as the main number" and the publish plan
already compare with or without the country code.

## Step 49 — Service area

After the map on the Address tab: the places a location serves, as chips,
"x of 20 used" (`address/ServiceAreaField.jsx`). Stored per location, like
the address — `locations.service_area` JSON (DB 0.15.0), each
`{ name, place_id }`.

**Google requires a place id for every place** (`serviceArea.places.placeInfos`,
`placeId` required, max 20), and only the Places API — which needs a key
this plugin does not hold — can find one. So (`App\Location\ServiceArea`):

- places read from Google keep their ids and are sent back; the plan
  compares by id and sends the list whole, keeping Google's `businessType`
  and `regionCode` (a removal here is a removal there);
- a place typed here has no id: kept, drawn dashed and labelled "website
  only", published as `areaServed`, and skipped on publish with the new
  reason `no_place_id`. A malformed id is dropped, never trimmed into a
  made-up one;
- typed places alone never clear Google's area.

The service area saves even when the address is locked by a mapped listing
(only address fields are refused), and the address is validated only when
it changes. Read by the import's `address` step, opening a listing and
*Refresh from Google* (only into an empty area); the website markup names
every place as schema.org `areaServed`. Live: the pet shop's 7 places came
across with their ids, and its publish plan shows the area unchanged;
FoundHint's listing has none.

## Step 50 — Photos tab redesigned

To the design: three cards in a row — **Logo** (a square dashed drop zone
on a tinted panel), **Cover photo** (a wide dashed zone) and **Add photos to
your gallery** (a tinted dashed card, upload icon, "Choose photos" pill) —
then a dashed "Your Google photos will appear here" card when there is
nothing yet. Each zone says "Your logo / or browse files", opens the file
picker, and now also takes files **dropped** onto it (`Picker` gained
`droppable`; one slot takes the first of several). With a photo, the zone
shows it with its status tag and an **Upload another** button appears; the
gallery card's button becomes "Add more photos". Dropped files go through
the same add action and server checks as chosen ones. Corners are explicit
(`rounded-[12px]`): the theme's base radius is 0, so `rounded-xl` would
render square.

## Step 51 — "Coming soon" banners, and the notice colours restored

`components/ComingSoonBanner.jsx` — a sparkle icon, a bold title, a "Coming
soon" tag and one line of what is coming — sits under the page title on the
Dashboard ("Advanced dashboard coming soon!"; the ordinary dashboard, not
the first-run introduction), Schema ("Advanced schema coming soon!") and SEO
audit ("Advanced SEO audit coming soon!", on both the empty and the results
screen). A plain `<aside>`, not a live region: it never changes.

**Fixed on the way:** `--notice`, `--notice-border` and `--notice-foreground`
had lost their values in the tooltip commit (2f7595c), so every
`bg-notice` / `border-notice-border` — the plan-limit `NoticeBar`, the
location bar's initials tile, the "Add a phone number" button — rendered
transparent with a near-black outline. Restored in `:root` from 12a12c2
(`#fff1eb`, `#ffc9af`, `#8a3b12`), with a comment saying what breaks without
them.

## Step 52 — Reconnecting no longer duplicates locations

**Bug:** disconnecting empties `google_locations` (the listing → location
links), so after reconnecting the same account the import could not tell
which location each listing was. With more than one location it could not
guess either, and created new ones — every reconnect doubled the business.

**Fix:** each location now remembers its own listing in
`locations.google_location_name` (DB 0.16.0, keyed). It is written by
`GoogleLocationRepository::map()` (moved, if the listing was another
location's), cleared only by a deliberate `unmap()`, and untouched by a
disconnect. When a listing is stored for the first time — including after a
disconnect — `upsert()` links it straight back to the location that
remembers it, so the import updates that location. A one-off migration
(`Installer::remember_google_listings()`) copies existing links into the new
column; it only fills empty memories. Integration tests replay link →
disconnect → reconnect, deliberate unlinking, moving a listing and the
migration; each part mutation-tested.

**Dev data repaired** (with the owner's go-ahead): the reconnect had made
copies #3 (FoundHint) and #4 (pet shop). The listings were re-linked to #1
and #2 and the copies deleted with their photos, attributes, services and
hours (nothing had been edited on them; a JSON backup was taken first). A
refresh then confirmed FoundHint's opening date (Sep 2026) from Google.

## Step 53 — "Token has been expired or revoked." handled

That text is Google's own, for a refresh token it no longer honours
(`invalid_grant`). On the OAuth route the plugin already caught it, cleared
the dead connection and said "Google has expired or withdrawn this
connection. Connect again to restore it." On the **connect-service** route
it did not: the service answers `{ code, message }` (WordPress-REST style),
`ConnectService::post()` read only `error`, so `invalid_grant` was never
seen — Google's raw message reached the screen, and the dead tokens stayed
stored, so the site kept claiming to be connected and every Google request
failed the same way until a manual disconnect/reconnect. `post()` now reads
`code` (then `error`). Smoke tests use the live service's real response
shape; reverting the fix fails four checks. Verified against the live
service with a fake refresh token (no real connection touched).

## Step 54 — readme.txt to WordPress.org standard

`readme.txt` rewritten from the product description doc (Claude Docs,
"FoundHint – Local SEO WordPress Plugin Description"), in WordPress.org's
format: title "FoundHint – Complete Local SEO, Schema, GMB Multi-Location &
Reviews Management", 133-character short description, 5 tags, Description /
Installation / FAQ / Screenshots / Changelog / Upgrade Notice, and the
External services and Bundled resources sections kept (External services now
also names reviews, replies, service area, booking links and opening date).
Every feature was checked against the code: what exists is described as it
works today; what does not is marked *(Coming soon)* — 21 items, including
the fix workflow's preview-and-confirm step, which the doc promises but the
plugin does not have (a fix applies on its button and the audit re-runs).
The plugin header's name and description now match the readme. The doc's
Free/Pro split is not reflected yet; that decision is deferred.

## Step 55 — Reviews screen redesigned

To the "FoundHint Reviews" design; "At a glance" and "Every review" (and
their menu entries) are gone.

**Built (real):**
- **Filters** — rating, reply status, review status (live / edited /
  removed by reviewer) and search (name or words, debounced), server-side
  (`ReviewRepository::where()`; `%`/`_` matched literally).
- **Pagination** — 10 per page by default (10/25/50/100), "Showing x to y of
  N", Previous / pages / Next; a filter or location change goes back to page
  1 and clears the selection.
- **Reviewer photos** — Google sends `profilePhotoUrl` for every review and
  it was stored but never drawn; now shown (no referrer), initials fallback.
- **Removed reviews** — a sync no longer deletes a review Google stopped
  returning: `reviews.removed_at` (DB 0.17.0) marks it, it stays readable
  under "Removed by reviewer", is excluded from counts/averages/"waiting",
  and cannot be replied to (409 `fhint_review_removed`, checked before any
  request to Google). It revives if Google returns it.
- **Edited** — `updateTime` more than 60 s after `createTime`
  (`EDIT_GRACE_SECONDS`): replies do not move `updateTime`, and Google
  stamps some untouched reviews seconds late.
- **Reply dialog** — review quoted, quick templates for the rating, a
  working **Built-in reply** (per-rating text, placeholders filled, first
  name tidied), byte counter /4,096, Publish / Update; edit and delete
  (confirmed) from the card.
- **Sync reviews** in the top bar, via a new header-actions slot
  (`context/HeaderActions.jsx`) any screen can portal buttons into.
- **Export CSV** — the filtered set (or the selection), UTF-8 with BOM,
  formula-leading cells neutralised.

**Drawn, not yet working:** auto-reply banner + Set up dialog (coming soon,
Save disabled), AI suggestion (coming soon), reply templates card + editor
(Pro: sample templates, insertable placeholders, Save/Import disabled),
bulk actions, email alerts and AI reply history (coming soon).

Verified on the real built bundle against a mocked API built from the live
site's own REST responses (the browser pane was logged out): filters,
paging, statuses, reply publish, sync, dialogs and the export file.
Integration: 651 checks; each new rule mutation-tested.

## Step 56 — Customer photos on reviews

Google sends the photos a customer attached as `reviewMediaItems[].thumbnailUrl`;
they were stored in the review's `payload` but never read.

- `ReviewMapper::photos()` reads them — `https` on `*.googleusercontent.com`
  only — and gives each a `full` address (size suffix → `=s1600`).
  `ReviewRepository::to_array()` adds `photos` to every review. No schema
  change: the data was already stored.
- `ReviewPhotos` shows 80px thumbnails under the comment (no referrer, a
  photo that fails to load is dropped); a click opens it large in the
  Reviews dialog frame, with Previous / Next when there are several, and
  falls back to the thumbnail if the large size will not load.

Smoke: 6 new checks (host filter, suffix swap, junk input); integration:
the listing carries photos. Both mutation-tested. Verified on the real
bundle against re-captured REST data: the pet-shop review shows its photo
(384×512 thumbnail, 900×1200 in the viewer).

## Step 57 — FoundHint Pro add-on structure

Version 1.0.0 for both plugins. Pro is a separate plugin
(`plugins/found-hint-pro`), **server-side only**; all UI, Pro screens
included, is in this plugin.

**In this plugin** (`docs/EXTENDING.md`):
- `fhint_admin_bootstrap_data` filter (`Admin\Enqueue`); the app's own
  bootstrap keys survive any filter.
- `src/admin/lib/pro.js` (`hasPro(feature)`, `proRestUrl()`),
  `components/ProFeature.jsx` (working screen or upsell),
  `store/api/proApi.js` (Pro endpoints, absolute URLs).
- First feature key `reviews.templates`: `ProTemplatesCard` (placeholder,
  reads Pro's status) in place of the `TemplatesCard` upsell.

**Pro skeleton (PHP only):** same module layout as this plugin
(`FHINTPRO\`, `fhintpro_` prefixes, `fhint-pro/v1`, text domain
`found-hint-pro`). Runs only with FoundHint ≥ 1.0.0 active (notice
otherwise); lifts limits via `fhint_limits`; `GET /status`;
`Admin\AppData` adds `pro` to the bootstrap data. `composer run
plugin:publish` → 36 KB zip.

Verified on the dev site with Pro active: bootstrap carries `pro`, no
Pro script is loaded, `/status` 200 (401 logged out); with the free
plugin skipped, a notice and no fatal. In the browser (real bundle,
mocked API): with Pro, the Pro card and one call to `/status`; without,
the upsell and no Pro request; no console errors. Pro smoke suite (15)
mutation-tested. Pro left deactivated on the dev site.

## Step 58 — Posts & Scheduling

A new "Posts & Scheduling" screen (sidebar, after Reviews), to the "FoundHint
Posts" design, for the location in the top bar. Auto-posting from the design
is left out.

**Server** (`includes/App/Post/`, DB 0.18.0 — new `posts` table):
- `PostMapper` — Google's v4 `localPosts` ⇄ rows (STANDARD/EVENT/OFFER,
  buttons, schedules as business-local wall time, offer fields, photo by
  link). Edits name `media` in the update mask only when the photo changed:
  a post written on Google can hold many photos/videos (a real one here has
  18) and this site keeps one link.
- `PostValidator` — per-field codes; drafts checked loosely, publishing
  strictly; sources filterable (`fhint_post_sources`) for Pro.
- `PostRepository`, `PostPublisher` (new post kept as `failed` with Google's
  reason when refused; live edits stored only after Google accepts),
  `PostSync` (upsert, forget on-Google posts Google dropped, never drafts),
  `PostMedia` (upload to the library; gallery and customer photos already on
  Google; whether Google can reach a link), `Posts` (the rules).
- REST `fhint/v1/posts…` — see includes/API/README.md "Posts".

**Screen** (`src/admin/pages/posts/`): Sync posts in the top bar; History;
blog card; "Turn reviews into posts"; type tabs with counts; status, time,
source and order filters; rows with status/type/source tags, View on
Google, Retry for failed, Edit/Finish, Delete (confirmed); pagination. The
composer: Update/Event/Offer, fields per type, button + "Use my website
address", photo (Upload, Your gallery, Customer photos), Now/Draft, live
Google preview; warnings when Google cannot fetch an uploaded photo (local
site) and when a post holds several photos/videos.

**Pro, drawn and inert** (`PRO` tags): Write with AI (header + composer),
Make with AI photo, Schedule, Schedule with a CSV file, Share Website Blog.
Feature keys in docs/EXTENDING.md.

Verified: real posts read from Google (the pet shop's video post); every
route on the real database (validation codes, drafts, counts, state,
photos, delete, 401 logged out); in the browser, the real bundle against a
mock built from those responses — publish, Google refusing a new post then
the retry going to the same row (PUT, no copy), live edit locked to its
type, draft offer, post from a review, gallery/customer pickers, upload
warning, filters, retry, delete. Smoke `posts.php` (81) and 72 new database
checks, mutation-tested. One Google listing ("FoundHint") answers posts with
Google's own "Internal error"; the pet shop works.

## Step 59 — Post photos on a site Google cannot reach

Google takes a post's photo only as a link, so an upload on a local site
could not be used. Now, when Google cannot reach this site's uploads, an
uploaded post photo is first added to the listing's Google gallery (as
bytes, the way listing photos are sent) and the post uses Google's link.
The composer says so before uploading (`uploads_reachable`), and confirms
afterwards. The three-step upload is now `MediaUpload::send_file()`, shared
by listing photos and posts. `POST /posts/media` takes `location_name` and
needs Google connected. Database test with Google answered in-process
(mutation-tested); the suite removes its test photo again.


## Step 60 — "Internal error encountered" on a post with an uploaded photo

Found on a real publish. Google answers a gallery upload with a temporary
`…/gpu-csl/…` photo link while it processes the file; it loads in a
browser, but Google's post service refuses it with a bare "Internal error
encountered". `PostMedia::settled()` now asks Google for the media item
again (up to 4 times, 2 s apart — `fhint_media_settle_pause`) and uses the
lasting link. Publishing with a still-temporary link is refused up front
(`post.media_url.processing`). The failed post was re-sent with the lasting
link and is live on the "FoundHint" listing. Smoke + database tests,
mutation-checked.

## Step 61 — Schema Manager: groundwork and Business schema (Steps 0–1)

Following docs/SCHEMA-PLAN.md. Pro builds, Free draws.

**Free** (DB 0.19.0):
- Tables `fhint_schema_entities`, `…_service_providers`, `…_service_areas`,
  `…_page_index` (created and dropped here, written only by Pro); `schema.*`
  settings defaults.
- `Frontend\Schema`: `fhint_schema_document` (a document from Pro replaces
  the free markup; feeds/embeds never print) and `fhint_schema_placement`
  (head or footer). The tag now carries `id="fhint-schema"`.
- `Graph::opening_hours()`, `address_node()`, `same_as()` public so Pro
  reuses them rather than copying the rules.
- "Veterinarian" (not a schema.org type) → `VeterinaryCare`, with a guarded
  migration of stored values.
- The Schema screen rebuilt to the design: header (sync time, Refresh from
  Google), five-tab bar with live summaries and an unsaved-changes prompt;
  tab 01 complete — Organization / LocalBusiness cards, searchable subtype
  (shadcn Combobox, added with the CLI), eligibility box, fields with
  requirement badges, From Google / Edited here, Edit / Use Google's value,
  `gbp.* · property` captions and disagreement notes, storefront vs service
  area, images from the listing, hours read-only, type details, placement
  cards with page chips, save bar, and the server-built JSON-LD preview
  (Copy schema, Test with Google, Check with Schema.org, the Code-tab tip
  for a site Google cannot reach). Tabs 02–04 say "Coming in a later
  update"; 05 keeps the working "Who publishes it" control.
- Without Pro the same screen is locked: read-only, an upgrade prompt
  (`upgrade_url`, filter `fhint_upgrade_url`), and the markup the free
  plugin really prints.

**Pro** (`FHINTPRO\App\Schema`): `Types` + `data/schema-types.json` (57
curated types, parents, Google matches, extras, service categories),
`IdFactory`, `EntityRepository`, `Document` (prune, dedupe by @id, drop
dangling references, property count), `BusinessFields` (provenance),
`Pieces\Business` (days with equal hours grouped, special hours for the
next 90 days, type extras), `BusinessSchema` (state, draft rules, save,
preview), `Validator`, `Pages`, `SchemaState`, `Renderer` (gated on
`schema.output`, not yet listed). REST `fhint-pro/v1/schema/{state,types,
pages,business,preview}`; saves need Google connected. Feature key
`schema.business`.

Verified: Pro smoke `schema.php` (121) and database `Integration/schema.php`
(36, own tables, restores the Google connection) — both mutation-tested;
free smoke and database suites (721) pass; real routes on the dev site
(type matched from "Software company", 11 of 18 fields from Google); the
real bundle against captured responses with Pro on (edit, preview, save,
refusal, reset, Organization, subtype by keyboard with its details at once,
placement chips and the home warning, unsaved-changes prompt) and off
(locked, no inputs, upgrade link, free markup).

## Step 62 — Premium rename; Schema Manager Step 2 (Location schema)

**Rename.** The add-on is **FoundHint Premium**: folder and main file
`found-hint-premium`, text domain `found-hint-premium`, namespace
`FHINTPREMIUM\`, constants `FHINTPREMIUM_`, options/hooks `fhintpremium_`,
REST `fhint-premium/v1`. The free app's bootstrap key stays `pro`
(`window.FHINT.pro`). The free plugin's user-facing "Pro" labels are still
to be renamed.

**Location schema** (docs/SCHEMA-PLAN.md Step 2). Branches are every
location but the main one (the main one is the business); one location →
the tab says Business schema describes it.
- Premium: `LocationFields` (provenance per branch: name, store code →
  branchCode, address incl. region, coordinates, map link from the CID,
  the branch's own phone and email, page URL = linked page else website,
  hours read-only), `Pieces\Location` (typed like the business — or its
  own category for a location trading under its own name — inherited logo,
  photos, price range; parentOrganization unless "not part of a group";
  unknown hours never published), `LocationSchema` (branches list, state,
  save with on/off and drafts, permanently closed never prints, default
  placement = its page + Contact, warnings `every_page_multi`, `no_pages`,
  `permanently_closed`). `IdFactory::location()` never builds an @id on
  another site's host. REST `schema/locations`, `schema/locations/{id}`,
  preview `entity: location`. Feature key `schema.locations`.
- Free: the Location tab — branch pills ("On n pages" / "Off"), on/off
  switch, fields (Branch / Address / Contact / Hours) with the shared
  field rows, Part of, sister branches, placement with its warnings, save
  bar, preview; locked view from each branch's free markup ("On every
  page"). `BusinessFields::resolve()` and `Validator::field()` now take the
  tab's definitions/scope.

Verified: Premium smoke 131 and database 59 (mutation-tested: parent
default, switch-off, multi-branch warning, permanently closed, foreign-host
id, parent link); real routes on the dev site (pet shop as PetStore, its
own store code, not part of the group); the real bundle with Premium on
(email, parent, switch off, save payload, refused email, plural summary)
and off (locked, no inputs, free markup).


## Step 63 — The Schema screen follows the selected location

The location switcher at the top of every page now drives the Schema
screen, as it does Reviews and the Business profile: a branch chosen there
opens the Location tab on that branch; the main location opens the
Business tab (Settings and later site-wide tabs stay put). Branch pills
switch the top bar too, and with the main location selected the Location
tab explains it and lists the branches. Refresh from Google refreshes the
location on screen (the branch on the Location tab, else the main one).
A switch with unsaved changes — from the bar or a pill — goes through the
Save / Discard / Stay prompt (a guard on the shared selection).
Verified on the real bundle: bar → Location tab + `location_id: 2` refresh,
bar → Business tab, prompt keeps the branch until Discard, pill → bar.

## Step 64 — Schema Manager Step 3: Service schema

The Service tab: a list per location (the main location's services, or a
branch's own list — the top bar decides) and an editor for one service.

**Shipped (Premium):** `Pieces\Service` (`provider` → the business or
branch `@id`s; a named Person `worksFor` the provider, a partner company
joins the providers; `areaServed` typed places; `offers` as a fixed price,
a starting price or a range; `@id` `{page}#service-{slug}`, never another
site's address); `ServiceSchema` (list, editor state, create, save, the
list switch, delete, reorder, preview, page checks); `ServiceRelations`
(providers and areas tables, written as whole lists); routes
`schema/services`, `schema/services/blank`, `schema/services/{id}`
(GET/PUT/PATCH/DELETE), `schema/services/order`; `schema.services` feature;
tab summary "N active · M to check". Services stay on the free plugin's
records (name, description, price, currency, page URL, on/off — shared with
the Profile screen and Google); only schema's own details go to the schema
tables.
**Shipped (free):** `ServiceRepository` deleting a service — or a branch's
list — also clears its schema settings, providers and areas; the Service
tab (list with badges, checks on demand, a switch that saves at once, drag
and up/down reordering; editor sections 01–05 and placement); the editor
scrolls into view and focuses the name when opened from the list.

**Verified:** Premium smoke 159 and database 103, every rule
mutation-tested (two survivors explained: "No price" already blanks the
price, Premium has no service limit). In the browser, against the real dev
site: add a service (a refused backwards range first), the preview's
`PriceSpecification`, the switch (one PATCH), remove (its schema rows gone
from the database), a branch's empty list and its defaults (the branch as
provider, pet-store categories).

**Bugs caught:** service and location `@id`s built from `?page_id=` links
lost the query, so on a site without pretty permalinks every page looked
like the home page — `IdFactory::page()` now keeps the arguments that name
a page. A just-added service briefly showed another one until the list
refreshed. "Add a service" opened the editor out of sight below a long
list.

## Step 65 — Organization schema QA fixes (D1–D8)

The QA report on the Organization output (1 critical, 4 high defects) —
all eight fixed in the Business tab (`docs/SCHEMA-PLAN.md`, "QA fixes").

**Shipped (Premium):** `Media` (avatar filter, self-hosted check, Google
photo import with an allow-list and dedupe by source, default logo, image
sizes); `Phone` (international form from the country's calling code and
trunk prefix; save check; "Printed as" note); `Pieces\WebSite`; the logo as
an `ImageObject` at `#logo`, `image` falling back to it; ten new business
fields (identity and contact point) with their validation; an
Organization's optional address and areas; profile links tidied and
deduplicated; `POST schema/media/import`; the business preview as a
`@graph` with the website; nested `@id`s resolvable in documents.
**Shipped (free):** Media Library logo and photo pickers (with "+ Add" for
Google photos), the new field groups and controls, an Organization's field
set (no hours, price, coordinates or map), phone, description and
profile-link guidance under their fields, messages for every new code.

**Verified:** Premium smoke 244 and database 124, mutation-tested (the
one survivor is a deliberate second safeguard: avatars are also caught by
the self-hosted rule). On real data: 7 Google photos → 6 offered (one
avatar); an import saved a 1600×899 JPEG and a second import reused it; a
foreign URL was refused; the phone `01518-984873` prints as
`+880-1518-984873` (the branch as `+880-1335-521022`); the preview links
`WebSite.publisher` to the business; the description guidance flags the
report's own case (320 characters, "local seo" ×3). Browser: pickers,
import, preview, new groups. Choosing inside the Media Library window was
simulated — the browser pane is not logged in to WordPress.

**Bugs caught:** a reference to the nested logo was dropped by the
document finaliser; branches would have printed the new logo object as the
text "Array"; repeated topics kept the last spelling instead of the first;
an Organization's address fields still said "Required by Google for a
storefront".

**Still open:** the SoftwareApplication node (a decision), live output
(Step 5), duplicate detection with SEO plugins, and the report's manual
tests.

## Step 66 — Organization and LocalBusiness as two tabs; tab switches

The Business tab became two schema tabs — Organization (the brand) and
LocalBusiness (the place) — each with its own fields and saved settings,
and every schema tab gained an on/off switch in the tab bar.

**Shipped (Premium):** `BusinessSchema` takes a kind (default
LocalBusiness, so branches, services and the tab state are unchanged); the
organization settings row and a one-time move of an old Organization row;
`Tabs`; `PUT schema/tabs`; `?kind=` on `schema/business`; preview
`entity: organization`; `parentOrganization` on the place when the brand is
on; the website's publisher follows the switches; the tab state reports
them.
**Shipped (free):** `schema.tabs.*` settings; six tabs with switches ("Off ·
not printed"); the off notice; the Business tab fixed to its kind (no kind
picker); the Organization without photos; LocalBusiness the default tab.

**Verified:** Premium smoke 246 and database 145, mutation-tested
(survivors explained: equivalent defaults and a redundant assignment).
Browser on the real site: six tabs, the Organization off by default with
its notice and no photos field, switching it on links the LocalBusiness
preview (`parentOrganization`, website `publisher` → `#organization`), no
console errors.

**Bug caught:** the off notice's wrapper let the page scroll sideways (the
grid stretched to the preview's longest line).

**Then:** a switched-off tab shows only an off panel in place of its form
(icon, "… schema is off" with an Off tag, what turning it on does, "Turn on
… schema"); its heading takes focus. Switching off the open tab with
unsaved changes goes through Save / Discard / Stay. Verified in the
browser: the panel alone, Turn on brings the form back, an unsaved edit
then Off prompts, Discard switches off and saves nothing.

## Step 67 — Design update A: choose your main business

From the new design (`FoundHint Schema (1).html`): with more than one
Google profile, the Main business tab first asks which one is the main
business — the one that represents the brand on this website — or takes a
head office that is not on Google, typed by hand.

**Shipped (Premium):** `MainBusiness` (the choice in `extras.main`;
candidates with area, rating and a "suggested" mark; choosing a location
makes it the primary location; a manual head office); `BusinessFields::manual()`
(the head office's values — nothing from a listing it is not); every
location a branch under a manual head office; `GET/PUT schema/main`; the
tab state carries `main`. The database suite now starts from default
settings (settings live in the real options table).
**Shipped (free):** `MainBusinessPicker` in place of the Main business form
while a choice is needed; messages for its codes.

**Verified:** Premium smoke 251, database 164, mutation-tested (both
survivors of the first run closed by new tests). Browser on the real site:
two profiles with ratings, the manual option's Continue disabled until a
name is typed, choosing FoundHint opens the form with "FoundHint is your
main business. Its fields are below." State restored afterwards (asking,
LocalBusiness off).

**Bug caught:** the database suite read the site's real tab switches, so
it failed whenever the developer had switched a tab off.

## Step 68 — Design update B: the Locations tab

The Locations tab now opens on a list of every Google profile — main
business, branches, separate businesses — with each one's page, output
status and issues; branches open in an editor with the design's four
sections; location setup assigns everything in three steps.

**Shipped (Premium):** `LocationRoles` (roles, the list, issues, found
profiles, setup, a separate business's own schema); `LocationSchema` — only
branches are branches, a branch's own type, the Organization as a parent
(only while it is on), inheritance switches, `set_page()`, the editor's
extra state; `MainBusiness` keeps whether customers visit; six routes.
**Shipped (free):** `LocationList`, `LocationSetup`, `SeparatePanel`,
`BranchSections`, `lib/locations`; "Part of" moved into 03 Parent business
(with the Organization added, "Not part of a group" kept); "All locations"
stays on the tab; `LocationRepository` writes a location's page.

**Verified:** Premium smoke 251, database 204, mutation-tested (one
survivor, equivalent: removed profiles are never added to the visible
rows). Free domain 142, database 721. Browser on the real site: the list
(FoundHint main and live; the Pet Shop a branch needing a page, flagged
for its other domain, found with a "separate" suggestion), the editor's
sections, the parent change reaching the preview, the unsaved prompt on
All locations, the wizard's three steps (cancelled). Nothing saved; the
developer's switches restored.

## Step 69 — Design update C: Settings, website structure, and live output

FoundHint Premium now prints the site's schema itself (Step 5): each page
gets its own graph — the Organization and LocalBusiness on their pages,
each live branch on its page, each service on its page, the website on the
home page, the page itself and its breadcrumb trail — in one script tag,
in the head or the footer. Tab 05 Website structure and the Settings
sections from the new design control it.

**Shipped (Premium):** `Output` (cached entities with their placement,
per-page nodes, page types), `Pieces\WebPage` (WebPage / AboutPage /
ContactPage, BreadcrumbList), `SiteSettings` (website rows, output switch
and position, page map, SEO plugins), `LiveCheck`, `Renderer` live with a
placement filter; routes `schema/website`, `schema/settings`,
`schema/page-map`, `schema/live-check`; tab summaries for 05 and 06;
features `schema.website`, `schema.settings`, `schema.output`.
**Shipped (free):** `WebsiteTab`, `OutputSettings` (above "Who publishes
it"), messages.

**Verified:** Premium smoke 273, database 224, mutation-tested (one
survivor: the home page's trail is also dropped for being one step long).
The live home page now prints Organization, ProfessionalService, WebSite
and WebPage from Premium. Browser: tab 05's rows, Settings' sections, the
page map with the real pages, Check my site.

**Bugs caught:** the main-business question would have stopped the
LocalBusiness printing until answered (it gates the screen only now); page
paths lost `?p=` on a site without pretty permalinks; the database suite
could leave a cache built from its test tables for the real site (it now
restores the cache version and flushes). On this Docker setup the server
cannot reach its own `localhost:8100`, so Check my site reports it could
not reach the site; the comparison itself was verified on the real home
page's HTML.

## Step 70 — Design update D: "Outputs on"

The branch editor's preview ends with the line from the design: "Outputs
on: /its-page/", or why it prints nowhere yet ("no page yet. Assign one to
publish.", not published yet, a shared page). `JsonPreview` takes it as
`outputsOn`.

**Bug caught:** a branch's `image` listed the brand's photos; the design
says a branch's images always come from its own Google profile. Branches
now print only their own photos imported into the Media Library, and the
editor lists Images among what is never inherited. Premium database 226
(the new check fails with the old behaviour); browser: the line and the
preview without the brand's photos.

This completes the design update (A–D).


## Step 71 — Locations, Services and Settings matched to the design

The screens now match `FoundHint Schema (1).html` in look and layout; no
feature was removed.

- **Locations list** (`LocationList`): the design's summary bar (icon,
  counts, "Synced from Google … ago", Run location setup as a link,
  Refresh from Google), the found-profiles banner, the six-column table
  (rounded role, output and warning pills with dots; main row first with
  "Main business — edit in tab 02"; light red background on blocked rows),
  Edit / Change or Assign page / Open tab 02 / Open, the "…" menu and the
  colour legend. The setup wizard, separate-business panel and the
  one-location panel stay. `syncedAt` reaches the list through
  `TabPanel` → `LocationTab`.
- **Branch editor**: fields in three columns when the panel is wide
  (name / phone / email, city / region / postcode, country / lat / long),
  one column when narrow (a container query). Long field tags and Google
  field paths wrap instead of spilling into the next column.
- **Services**: with a service open, the list sits above its form and the
  preview runs beside both (the editor's wrapper is `display: contents`,
  so its form and preview are cells of the tab's grid). The list is never
  remounted when switching services; on a narrow screen everything stacks.
  Reordering, publish switches and everything else are unchanged.
- **Settings**: status tags use the design's rounded pills.

Lint, build and every smoke suite (free and Premium) pass. Docs: `SCHEMA-PLAN.md` §4 (shared pieces: pills, the two layouts, `JsonPreview`'s `outputsOn` and `className`) and its open items. Browser: list,
editor, setup wizard and separate panel against the design at 1440px, the
services layout at 1440px and phone width. The Pet Shop was made a branch
to view the editor and set back to separate afterwards.

## Step 72 — A separate business opens beside its schema

"Open" on a separate business used to add its warning and schema under
the table, full width. It now replaces the list like Edit does for a
branch: `SeparatePanel` has the "All locations" breadcrumb, the Separate
and "Not on this site" pills, its name and address, the warning, three
steps to publish it on its own website, Copy schema and Treat as a branch
anyway on the left, and the JSON preview on the right ("Outputs on: not
this site"). Focus moves to its heading. Browser: open, back, the preview
beside the panel at 1440px. The Pet Shop was set to separate for the
check and returned to branch afterwards.

## Step 73 — Create location page, and the head-office notice

The last two Locations items from the design.

**Create location page.** Branch editor section 01 now has the design's
two cards: *Create location page* (Recommended, showing
`/locations/{branch}/`) and *Use an existing page* (the page picker).
Picking "Create" shows one confirm, "Create and publish page", because it
publishes real content. Premium's new `LocationPage` then publishes a page
under a "Locations" parent (the site's own `/locations/` page if it has
one), with the branch's description, address, phone (tel: link), opening
hours (days nobody set are left out) and a map (an embed when there is a
map pin, plus a Google Maps link), and assigns it like a picked page. The
page is the owner's to edit from then on; FoundHint never rewrites it.
Pages it made carry `_fhintpremium_location_page`, so the card shows as
chosen. Route: `POST schema/locations/{id}/page`. Errors:
`schema.location.page.no_name`, `fhintpremium_cannot_publish_pages`,
`fhintpremium_page_not_created`.

**Head-office notice.** When location setup says customers don't visit the
main business, tab 02 is off. Its panel now says "Your main business is a
head office. It's described in 01 Organization, and your branches link to
it as their parent. Change this in location setup." with *Open 01
Organization* and *Change in location setup*, and the tab reads "Head
office · described in 01" instead of "Off · not printed". The turn-on
button stays.

**Tests.** Premium smoke 286 (+10: escaping, the one-line address, tel
link, two periods, closed / 24 hours, unset days left out, embed only with
a pin, slug and its fallback); database 237 (+7: published, under
Locations, its details, "created" true and then false for another page,
the main business refused; cleans up the pages it made). Every new check
was mutation-tested and fails against broken code. The free harness's
`esc_html` stand-in now really escapes (all free suites still pass).
Browser: created the Pet Shop's page from the editor (branch went Live,
its PetStore schema printed on the page), then deleted it; the head-office
panel and its links.

## Step 74 — Services matched to the design

**Look.** With a service open, the list and its editor are one card, as in
the design: header, "Services offered" with its counts, the rows in their
own bordered box, then the black "Editing" bar and the sections (orange
numbers, 15px titles, 2px dark dividers). Rows use the design's rounded
"From Google" / "N to check" pills, a green Active or grey Inactive, an
orange edge and tint on the open service, and fade when inactive. Field
tags are rounded pills; area chips have a dark border and the Add button is
black. Nothing was removed: reordering (drag and arrows), the checks list,
the featured-image choice and Remove service stay. New file:
`components/services/pills.js`.

**Selects were grey.** The shared field style greys anything matching CSS
`:read-only`, which every `<select>` does; the Services editor now
overrides it so its selects are white like the design's. (Other screens
still use the shared style unchanged.)

**Google photo as the image.** The Image select lists the list owner's
synced Google photos by role ("Google photo: Cover 1", "Gallery 2" …;
`options.photos` from `ServiceSchema::photo_choices()`). Saving copies the
photo into the Media Library before anything is written (`with_photo()` →
`Media::import`, which accepts only that profile's photos), so a failed
download leaves no half-saved service. The service stores the local URL in
`image_url` and the Google URL in `extras.image_source`; the schema prints
the local copy only, and a preview never downloads.

**No-areas warning.** `no_areas` ("No service areas yet. Add the places
you actually serve.") joins the service warnings, shown with the others
under 04 and counted in "N to check".

**Tests.** Premium database 243 (+6: no_areas and clearing it, a Google
photo must be an address, a photo not on the profile is refused with
nothing saved, a preview never prints Google's address, photos offered);
one existing check now expects `no_areas` too. Each was mutation-tested.
Browser: the list and editor beside the design at 1440px; picked "Google
photo: Gallery 1", saved — the schema's image became
`/wp-content/uploads/…/data-center-management-photo.jpg` and the choice
survived a reload; then set back to No image and the copied file deleted.

## Step 75 — Settings checked against the design

Compared tab 06 with the design's Settings at 1440px. Changed:

- **Add to my site header**: the design's 34px icon box (orange on
  #FFF1EB) and an ⓘ hint beside the title. The "Where in the page" select
  is white — it was greyed by the shared field style's `:read-only` rule,
  which every `<select>` matches.
- **Works with your SEO plugin**: active plugins one per row; the
  supported ones that aren't installed share one row, as in the design
  ("Rank Math, All in One SEO, SEOPress — Supported. Not installed." ·
  Ready). The Yoast fix box uses the design's colours and an orange
  button.

Kept on purpose: the header's one-line description, each page's path and
"Your other N pages get: …" in What goes where (the design shows names
only), Who publishes it, and What gets added showing the single
`<script id="fhint-schema">` @graph that Premium really prints (the
design draws one script per section).

**Bug fixed**: tab 02's summary said "Head office · described in 01"
whenever location setup recorded that customers don't visit, even with
the LocalBusiness tab switched on and printing. It now shows only while
the tab is off; switched on, it names the type as before.

Browser: the header, select, plugin rows and tab 02's summary on the dev
site. The Yoast box needs Yoast active, so only its styles changed.

## Step 76 — Premium licensing with Freemius

**Shipped (Premium):**
- `freemius/wordpress-sdk` 2.13.5 as a Composer runtime dependency, and
  `includes/freemius.php` with the dashboard's `fhp_fs()` initialisation
  (product 43715), loaded with the plugin file. Two changes from the
  dashboard snippet: the SDK path is Composer's, and the
  `wp_org_gatekeeper` line is left out (Premium is premium-only; the free
  plugin is its own WordPress.org plugin).
- `App\Core\License`: `active()` (licence or trial, failing closed),
  `state()` (`{ active, activate_url, account_url }`), `required()`.
- Without a licence: no features (the app shows upsells), no schema output
  (the site prints the free markup), and every route refuses with 403
  `fhintpremium_license_required`. `GET status` still answers and reports
  the licence. Saved data is kept.
- The release zip now ships `composer.lock`, so it installs the exact SDK
  version tested (1.10 MB with the SDK).

**Shipped (free):** `licenseInactive()` / `activateUrl()` in `lib/pro.js`;
the Schema screen's notice says "Activate your FoundHint Premium licence"
with an Activate licence button (to the Plugins screen, where Freemius puts
activation) when Premium is installed but not activated, and "Upgrade to
Premium" without Premium. The last user-facing "Pro" strings became
"Premium".

**Verified:** Premium smoke 18 (+3: no features and `active: false`
without a licence, no invented activation link without the SDK); database
248 (+5: no features, routes refused with `license_required`, status still
answers without a key, features back with a licence). Each new check was
mutation-tested (failing open, ungated features, ungated routes, a status
that needed a licence). On the dev site a real licence was activated
through Freemius and Premium unlocked; forcing the licence off (a
temporary must-use plugin, removed after) locked the Schema screen with
the activation notice, and the home page fell back to the free markup
(ProfessionalService, OfferCatalog, PetStore) — and back to Premium's
Organization, ProfessionalService, WebSite, WebPage when removed. phpcs
needed one documented exception: Freemius's own names (`fhp_fs`,
`$fhp_fs`, `fhp_fs_loaded`).

## Step 77 — Review round: names, defaults, switches, page source

Changes asked for after testing:

- **Tab names** without "schema": Organization, LocalBusiness, Locations,
  Services (Website structure and Settings unchanged).
- **Organization preview** shows the Organization alone. The WebSite node
  (added to the business preview in QA D5) belongs to 05 Website structure
  and prints from there; it is still published by the business.
- **Website structure switches save at once** (toast, no Save needed),
  like the tab switches. Turning on About or Contact with no page to use
  yet still waits for its page and Save. (The tab-bar switches already
  saved at once — verified against the server.)
- **Organization starts on the home page**; the LocalBusiness keeps every
  page.
- **Everything starts off**: every tab, the website and each page
  (`Settings::defaults()`), and every service — a service publishes only
  once switched on in Schema (`ServiceSchema::view()`: a saved service with
  no schema settings row is inactive; the list reads the same). On an
  existing site this turns off services that were never saved in Schema;
  on the dev site 2 of 15 stay on.
- **Website tab without Premium** (or its licence) shows a locked Premium
  panel (`PremiumTab`: Get Premium, or Activate licence) instead of
  "Coming soon".
- **Page source**: the JSON-LD sits between `<!-- This site uses FoundHint
  Local SEO vX - https://foundhint.com/ -->` and `<!-- / FoundHint Local
  SEO -->` (`Frontend\Schema::script_tag()`, so free and Premium output
  both).
- **Get Pro → foundhint.com/pricing/**: the default `fhint_upgrade_url`,
  and a "Get Pro" link on the Plugins screen while Premium isn't installed.

**Verified:** free smoke (schema-graph +2: the opening and closing
comments) and database 721; Premium database 253 (updated: single-node
previews, defaults all off; new: WebPage off, Organization on the home
page, a never-saved service off and switched on, the website published by
the business). Mutation-tested: Organization on every page, services on by
default, WebSite back in the preview, a missing closing comment, the free
defaults turning a tab on. Browser: renamed tabs; a Breadcrumbs switch
saved to the server with no Save (and turned back off); the Organization
preview without WebSite; the home page source with both comments; the
Website tab's Premium panel with the licence forced off (temporary
must-use plugin, removed).

## Step 78 — Tab switches confirm their save

The tab-bar switches already saved at once (`PUT schema/tabs`); they now
also say so: "Services is on and added to your site." / "Services is off.
Nothing from it is added to your site." (errors still show their message).
The off panel's "Turn on" uses the same path, so it confirms too.
Browser: Services switched off and on, each time the toast showed and the
setting changed on the server.

## Step 79 — Photos from the Media Library; the locked Schema screen

**Photos.** On the Business Profile's Photos tab, "Upload logo", "Upload
cover photo", "Upload another" and the gallery's "Add photos" open the
WordPress Media Library (JPEG and PNG only, the types Google takes; several
at once for the gallery). The chosen image is used as it is —
`POST /profile/media` takes `attachment_id` instead of a file
(`MediaUpload::add_attachment()`), checked against Google's size and
dimension limits from the file itself. Dropping files on a slot still
uploads them, and without the library on the page the file picker is used.

Fixed on the way: removing a waiting photo deleted its attachment, which
would have deleted an image the owner picked from their library. Files
FoundHint uploads now carry `_fhint_uploaded`, and only those are deleted.

The Media Library helpers moved from `pages/schema/lib/media.js` to the
shared `lib/media.js` (with a `types` filter).

**Locked Schema.** Without Premium, each schema tab shows sample content
(a made-up dentist, never the site's data), blurred and hidden from
assistive technology, under a card: "The Schema Manager is a Premium
feature" with **Unlock with Premium** → foundhint.com/pricing/ (new tab).
With Premium installed but its licence inactive, the same card offers
**Activate licence**. Settings stays usable — "Who publishes it" is free —
and keeps the header notice; the other tabs drop it, so the button is not
shown twice. New component: `components/page/LockedSchema.jsx`.

**Verified:** free database 728 (+7: a library image becomes a waiting
photo in its role, an undersized one and a missing one are refused,
removing it keeps the owner's image, an uploaded one is still deleted);
mutation-tested (discard deleting library images, never deleting uploads,
skipping the size check). Browser: the gallery button opened the Media
Library with "Add to gallery"; the Schema screen without Premium (forced
through a temporary must-use plugin, removed) showed the blurred sample
and the card, with Unlock with Premium linking to foundhint.com/pricing/,
and Activate licence when Premium was installed but unlicensed; Settings
kept "Who publishes it".

## Step 80 — The lock covers only the schema preview

Step 79's lock blurred the whole tab. Now, without Premium, every tab shows
its real content read-only as before (fields visible, none editable), and
only the JSON-LD preview is locked: `JsonPreview` takes `locked` and hands
off to `shared/LockedPreview.jsx` — the panel's frame, sample markup
blurred and hidden from assistive technology, and a card "Schema preview is
a Premium feature" with **Unlock with Premium** (foundhint.com/pricing/, new
tab), or **Activate licence** when Premium is installed but unlicensed.
Business, Location and Service tabs pass `locked`. `LockedSchema.jsx` is
removed and the header's upgrade notice is back on every locked tab.

Browser (Premium hidden through a temporary must-use plugin, removed):
LocalBusiness 21 fields, Organization 15, Services 27 — none editable — and
the card only in the preview; the unlock link goes to the pricing page.

## Step 81 — Premium highlighted on the schema tabs

Without Premium, a schema tab whose summary is just "Premium" shows it as
an orange pill with a sparkle icon (brand #D8521F on #FFF1EB) instead of
plain grey text. `tabSummaries()` now returns `premium: { key: true }` for
those tabs, so `TabBar` styles them without comparing translated text.
LocalBusiness keeps its free summary (the free plugin prints that schema)
and Settings keeps "Who publishes it". Browser: Organization, Locations,
Services and Website structure carry the pill with Premium hidden.
LocalBusiness now carries the Premium pill too: without Premium its summary
is "Premium" rather than the free markup's type (`tabSummaries()` no longer
takes `free`).

## Step 82 — Scheduling posts: the free side (Phase 1)

Plan: `docs/POSTS-SCHEDULE-PLAN.md`, from the "FoundHint Posts" design.
Scheduling is Premium (`posts.schedule`); this step is everything the free
plugin owns. Premium's schedule route and its sender are still open there.

**Server:**
- `PUT /posts/{id}` on a `scheduled` post checks the publishing rules on
  every save (it is sent by itself later) and keeps its status and time.
- New free `POST /posts/{id}/unschedule`: scheduled → draft, time cleared;
  `409 fhint_post_not_scheduled` otherwise. Needs only the capability.
- Every post carries `scheduled_local` (site wall time, datetime-local
  shape); `GET /posts/state` carries `timezone`.
- List order in SQL, the design's rule: newest first puts what was posted
  first and the scheduled posts after it, soonest due first; oldest first
  is the exact reverse.

**Screen:** `Composer.jsx` (696 lines) split into `components/composer/*`,
`hooks/useComposer.js` and `lib/composer.js`, every file ≤ 150 lines.
When to publish → Schedule shows "Publish on" with the site's time zone;
saving is the free save and then Premium's `schedule` call; a refused time
shows at the picker and the post stays a draft (new) or keeps its earlier
time (already scheduled). Choosing Draft on a scheduled post unschedules it.
Rows: "Goes live in 3d · date", **Publish now**, **Cancel schedule**,
**Change**; *Scheduled* in the status filter. Without Premium the option
keeps its `PRO` tag; a post already queued says "Needs FoundHint Premium to
send", shows its time read-only, and can still be published, changed or
cancelled.

**Verified:** database suite 741 (13 new: order both ways, strict save,
time kept, unschedule and its 409/404), each rule mutation-checked (strict
check removed → 1 fail; unschedule left scheduled → 2; old order → 3); REST
routes smoke 685 (route registered, capability-only guard); every smoke
suite, `composer lint` and `npm run lint` clean. Real bundle in the browser
against a stateful mock with Premium on and off: reschedule, too-soon time
(error at the picker — this caught a wrong "saved as a draft" note for a
post that was already scheduled; fixed), new scheduled post (create +
schedule), cancel, publish now, scheduled → draft (PUT + unschedule),
Premium off (disabled option, read-only time, save sends only PUT, toast no
longer promises a send). Not yet run against Premium itself — its route
does not exist yet.

## Step 83 — Scheduling posts: Premium's route and sender

The Schedule option was locked on the dev site because Premium did not yet
serve `posts.schedule`. Built in `found-hint-premium`:

- `App/Post/ScheduleRules` — the time rules, pure: site wall time
  (`wp_timezone()`) → UTC; required, real date (no "Feb 31" rollover), ≥ 5
  minutes ahead, ≤ a year, before an event ends.
- `App/Post/Scheduler` — `schedule()` (draft, failed or scheduled only;
  Publish's rules plus the time rules; then one cron event at the post's
  own time) and `run()`, the sender: a five-minute WP-Cron sweep, kept
  scheduled on every load and cleared on deactivation, 10 posts a run.
- `App/Post/Queue` — the only queries Premium runs on the free posts
  table: due posts, the claim (`scheduled` → `sending` in one conditional
  UPDATE, so two overlapping sweeps never send a post twice), and posts
  stuck `sending` 15 minutes → failed with a reason, never resent.
- `API/PostSchedule` — `POST fhint-premium/v1/posts/{id}/schedule`
  `{ scheduled_at }`; needs the licence, the capability and Google.
- `posts.schedule` added to `Features::active()`.

Free plugin: new short-lived status `sending` — documented in
`CreatePostsTable`, listed under *Scheduled*, labelled "Sending" with "Being
sent to Google now"; edit, publish, unschedule and delete answer `409
fhint_post_sending` while it lasts. New messages for
`fhint_post_not_scheduled`, `fhint_post_sending`,
`fhintpremium_post_not_schedulable`; `fhintpremium_google_required` now
reads "Connect your Google Business Profile first." (it is shared by schema
and posts).

**Verified:** Premium smoke 17 (time rules, incl. summer time; the "a year"
bound was first written as wall time and failed across the DST change —
the test was wrong, now computed from the timestamp), Premium database 42
on its own tables with Google answered in-process. Mutation-checked: claim
without its status check (first passed — MySQL reports 0 changed rows for
an unchanged row, so a second claim on the same row proved nothing; a
"cancelled before the sweep" case was added and now catches it), stuck
posts returned to the queue, scheduling without Publish's rules, the free
mid-send guard, no lead time — each fails its tests. Free database 741,
every free smoke suite, Premium schema suites (253 + 286), both PHPCS and
ESLint clean, build clean. On the dev site: the route is registered,
`posts.schedule` is listed, the sweep is queued. Not verified: a real
scheduled send to Google (it would post on the live listing), and the
screen while logged in.

## Step 84 — Newest post on top, scheduled ones included

Changed on request: the design grouped scheduled posts after the posted
ones (soonest due first); the list now puts the last post added on top,
whatever its status — ordered by when it was published, else last saved
(a scheduled post: when it was scheduled). `PostRepository::all()` is back
to `COALESCE( published_at, updated_at )`, id as the tie-break; `old` is
the exact reverse. Database suite 740, the ordering test rewritten and
mutation-checked: grouping scheduled posts last fails it, and so does
ordering by id alone.

## Step 85 — "Turn reviews into posts" removed

Removed on request from the Posts screen: the card (`ReviewsCard.jsx`),
its `reviewPost()` helper, and `reviews` from `GET /posts/state` (with
`Posts::shareable_reviews()`, so the state no longer queries reviews).
Posts already written from a review keep their `review` source and its
"From a review" tag; `review` stays an allowed source. ESLint, PHPCS and
the build are clean; posts smoke 86, REST routes 685, database 740.

## Step 86 — "Schedule with a CSV file" removed

Removed on request: the disabled, Premium-tagged button in the Posts header
(`PostsHeader.jsx`) and the `posts.csv` row in `docs/EXTENDING.md`. CSV
scheduling (Phase 2 of `docs/POSTS-SCHEDULE-PLAN.md`) is on hold. The
`csv` source and its "From CSV" tag stay, for any post that carries it.
ESLint and the build are clean.

## Step 87 — Share your blog on Google (Premium, `posts.blog`)

Requested: the card's "Share Website Blog" button becomes a switch; when on,
a "GBP Posting" link after View under each blog post opens a new post on
the FoundHint Posts screen, published like any other. Kept Premium-only
(owner's call).

**Free:** setting `posts.blog_sharing` (default off, written only by
Premium). `Admin\BlogSharing` adds "GBP Posting" after View in Posts → All
Posts — published `post`s only, for users who can manage FoundHint, and only
when `fhint_blog_sharing_enabled` (new filter, Premium answers it) is true;
it links to `admin.php?page=fhint#/posts?share=<id>`. `BlogCard` is a
`Switch` (PRO tag and disabled without Premium). `useBlogShare` waits for
the location's listing, opens the composer on `blogPost()` (title + excerpt
as the text, "Learn more" to the article, the featured image when Google
can fetch it, source `blog`), then drops `share` from the URL so a reload
does not reopen it.

**Premium:** `App/Post/BlogSharing` (`is_on()` = licence + switch, `set()`,
`blog_post()`, `summary()` cut to 1,500 characters, adds source `blog`),
`API/PostBlog` (`GET|PUT posts/blog-sharing`, `GET posts/blog/{id}`),
`posts.blog` in `Features::active()`.

**Verified:** Premium smoke 21 (summary), Premium database 62 (+20: the
draft shape, drafts and pages refused, switch off → no link, link right
after View and to the right URL, not for drafts/pages/logged-out, both
routes, a post saved with source `blog`; the test blog posts and the site's
settings are removed/restored), mutation-checked — the "after View" test
first passed with that rule broken (View was last in the test row); View now
sits mid-row and the mutation fails it. In the browser against the mock:
switch on/off, the share link opens a filled composer and publishing sends
`source=blog`; **caught a bug** — a link to a missing blog post reopened the
previous one, because RTK Query keeps the last answer while loading the
next; fixed with `currentData` and an id check. Premium off: switch disabled
with its tag, the link shows a Premium message and opens nothing. Free
database 740, all smoke suites, both PHPCS, ESLint, build clean. Not
checked: the real All Posts screen while logged in.

## Step 88 — Fix: every admin page crashed after step 87

`Admin::init()` called `BlogSharing::init()` without importing
`FHINT\Admin\BlogSharing`, so PHP looked for `FHINT\BlogSharing` and every
wp-admin request died ("Class "FHINT\BlogSharing" not found"). Step 87's
tests called `Admin\BlogSharing` directly and never ran `Admin::init()`,
which only runs on admin pages. Fixed with the `use` line; the database
suite now runs `FHINT\Admin::init()` and checks the link is wired (741).
With the import removed it dies with exit 255 and no summary line — the
fatal goes to the WordPress debug log, not the console.

## Step 89 — GBP Posting in the block editor

Requested: the GBP Posting button in the post editor's top bar (beside
its other pinned icons), opening the composer as a popup right there.

**How:** the editor has no public API for a bare header button; a plugin
sidebar (`wp.editor.PluginSidebar`) is what pins an icon there. So
`src/editor/toolbar.js` registers one, and when it opens it puts back the
sidebar that was open (or closes it) and opens FoundHint's popup for the
current post — one click. The popup is the Posts `Composer` in this
bundle's own React tree (`.fhint-ui` host on `<body>`), with its own
store, toasts and theme. `useEditorShare` walks: Premium → Google listings
(asks which one when there are several; the editor has no location bar)
→ the blog post (Premium's `posts/blog/{id}`; an unpublished post is
explained, not shared) → the composer, filled as from the list link.

**Separate bundle:** `vite.editor.config.js` → `assets/build/editor`
(`npm run build` builds both). `Admin\EditorAssets` enqueues it on
`enqueue_block_editor_assets` only for a `post` in the block editor, for a
FoundHint manager, while `BlogSharing::enabled()`; it localises the same
`window.FHINT` (`Enqueue::bootstrap_data()` is now public). The admin's CSS
was split: `src/admin/styles/theme.css` holds tokens and FoundHint-only
rules for both bundles; `index.css` keeps the page-wide preflight and base
rules — its build output is byte-identical to before. The editor gets
Tailwind's preflight (4.x) wrapped in `@scope (.fhint-ui, [data-slot=
"dialog-portal"], [data-slot="alert-dialog-portal"], [data-sonner-toaster])`.
ESLint skips the Tailwind entry stylesheets.

**Verified:** database 747 (+6: hooked; loads for a blog post in the block
editor with sharing on; not in the classic editor, not for a page, not
with sharing off, not for a non-manager), each condition mutation-checked.
Built editor CSS: the reset only inside `@scope`; outside it only
Tailwind's `--tw-*` variable defaults. Real editor bundle in a browser
page with a stand-in for `wp.*` and WordPress-styled elements: their
margins, font size, padding and border unchanged before, during and after
the popup; the toolbar click opens the filled composer and publishing
sends `source=blog`. **Caught a bug:** the sidebar open before the first
click was not put back (it was only recorded on a store change); now
recorded at registration. Not checked: the real WordPress editor (needs a
login) — the store names `core/interface` and `getActiveComplementaryArea`
are WordPress's, scope `core` (and `core/edit-post` before 6.6).

## Step 89 — GBP Posting in the block editor

Requested: the GBP Posting button in the post editor's top bar (beside
its other pinned icons), opening the composer as a popup right there.

**How:** the editor has no public API for a bare header button; a plugin
sidebar (`wp.editor.PluginSidebar`) is what pins an icon there. So
`src/editor/toolbar.js` registers one, and when it opens it puts back the
sidebar that was open (or closes it) and opens FoundHint's popup for the
current post — one click. The popup is the Posts `Composer` in this
bundle's own React tree (`.fhint-ui` host on `<body>`), with its own
store, toasts and theme. `useEditorShare` walks: Premium → Google listings
(asks which one when there are several; the editor has no location bar)
→ the blog post (Premium's `posts/blog/{id}`; an unpublished post is
explained, not shared) → the composer, filled as from the list link.

**Separate bundle:** `vite.editor.config.js` → `assets/build/editor`
(`npm run build` builds both). `Admin\EditorAssets` enqueues it on
`enqueue_block_editor_assets` only for a `post` in the block editor, for a
FoundHint manager, while `BlogSharing::enabled()`; it localises the same
`window.FHINT` (`Enqueue::bootstrap_data()` is now public). The admin's CSS
was split: `src/admin/styles/theme.css` holds tokens and FoundHint-only
rules for both bundles; `index.css` keeps the page-wide preflight and base
rules — its build output is byte-identical to before. The editor gets
Tailwind's preflight (4.x) wrapped in `@scope (.fhint-ui, [data-slot=
"dialog-portal"], [data-slot="alert-dialog-portal"], [data-sonner-toaster])`.
ESLint skips the Tailwind entry stylesheets.

**Verified:** database 747 (+6: hooked; loads for a blog post in the block
editor with sharing on; not in the classic editor, not for a page, not
with sharing off, not for a non-manager), each condition mutation-checked.
Built editor CSS: the reset only inside `@scope`; outside it only
Tailwind's `--tw-*` variable defaults. Real editor bundle in a browser
page with a stand-in for `wp.*` and WordPress-styled elements: their
margins, font size, padding and border unchanged before, during and after
the popup; the toolbar click opens the filled composer and publishing
sends `source=blog`. **Caught a bug:** the sidebar open before the first
click was not put back (it was only recorded on a store change); now
recorded at registration. Not checked: the real WordPress editor (needs a
login) — the store names `core/interface` and `getActiveComplementaryArea`
are WordPress's, scope `core` (and `core/edit-post` before 6.6).

## Step 90 — GBP Posting: icon, link, Media Library, blank description

Requested: the toolbar icon as a page with a "+" badge in the brand colour;
the button link the published post's URL by default; "Choose photo" opening
the Media Library on the Posts screen and in the editor; the description
blank.

- **Icon:** `src/editor/toolbar.js` draws a page with a folded corner,
  lines and a "+" badge, stroked `#FF6B35`.
- **Link:** already the article's permalink (`cta_url`, "Learn more");
  now covered by a Premium database test.
- **Description:** starts blank. Premium's `posts/blog/{id}` no longer
  builds text (`summary()` and the excerpt removed; test says so).
- **Media Library:** the photo field passes `onAttachments` to the shared
  `Picker`, so "Choose photo" opens `wp.media` (files can still be
  dropped). New `PostMedia::from_library()` + `POST /posts/media/library`:
  Google's limits checked from the file, no copy in the library, own link
  when reachable else via the listing's gallery. `EditorAssets` also calls
  `wp_enqueue_media()`. While the library is open the composer stops being
  modal and ignores close requests (`lib/media.js` announces it,
  `hooks/useMediaOpen`), so clicking in the library or pressing its Esc no
  longer closes the post.
- **Split:** `PhotoField.jsx` (was 316 lines) → `photo/GooglePhotoPicker`,
  `photo/PhotoChooser`, `photo/PhotoNotes`, `hooks/usePhotoChoice`; the
  composer's photo handler moved into `useComposer` (Composer 141 lines).

**Verified:** database 756 (+9: library photo via the gallery with Google's
lasting link, same attachment, no library copy, missing/unknown refused, a
too-small photo refused before anything is sent), REST routes 695; the
size check and the reachable branch each mutation-checked. Premium 17 +
63. In the browser with a stand-in `wp.media` window (above the dialog,
with a search box, Esc to close), on both the Posts screen and the editor:
the library opens, its search keeps focus, clicking in it leaves the post
open, Select sends `POST /posts/media/library` once and shows Google's
link; Esc closes only the library, a second Esc the post. Icon rendered
from the toolbar code on light and dark. All smoke suites, both PHPCS,
ESLint and both builds clean. Not checked: the real `wp.media` and editor.

## Step 91 — "Customer photos" removed from post photos

Removed on request, on the Posts screen and the editor popup alike (one
shared photo field): the "Customer photos" pill (`photo/PhotoChooser`), the
customer branch of the picker (now `GooglePhotoPicker` shows "Your gallery"
only), and the warning's mention of it. Server: `PostMedia::choices()` —
`GET /posts/photos` — returns `{ gallery }` only and no longer reads
reviews. Reviews keep their own photos on the Reviews screen. Database
757 (+1: only the gallery is offered), smoke suites, PHPCS, ESLint, both
builds clean.

## Step 92 — Checked: FoundHint without Premium, and Premium unlicensed

Run on the dev site's real database without changing it: WordPress loaded
with Premium filtered out of `active_plugins` (or its licence filtered off)
for that one process.

**Premium not active** — all fine: FoundHint loads; the admin module wires;
no "GBP Posting" link under blog posts; the editor bundle is not loaded;
the app gets no `pro` data (PRO tags, Schedule and the blog switch
disabled — checked in the browser earlier); no `fhint-premium` routes;
`/posts` and `/posts/state` answer 200; unscheduling still works; source
`blog` refused; nothing listens to a leftover sender event. The home page
renders with the free schema markup. (The one PHP warning on every request,
`WP_DEBUG_LOG already defined`, is the container's `WORDPRESS_CONFIG_EXTRA`
repeating `wp-config.php` — not FoundHint.)

**Premium active, licence inactive** — one bug, fixed: every route answered
`403 fhintpremium_license_required`, features were empty and blog sharing
stayed off even with its switch on — but the five-minute sender still sent
posts scheduled before the licence lapsed (while the screen said they wait
for Premium). `Scheduler::run()` now returns early without a licence; posts
stay scheduled and go out once it is back. Premium database 66 (+3); with
the guard removed the new checks fail. PHPCS clean.

## Step 82 — Review reply templates work with Premium

Before: without Premium the Reviews screen drew the full templates card
from sample data (a preview that could not save); with Premium it showed a
placeholder ("FoundHint Premium X is active"), and Premium had no template
code. Now Premium stores and serves them, and the same card works for real.

**Premium:** table `fhintpremium_review_templates` (DB 1.1.0); rules in
`App\Review\Templates` (rating 1–5, kind comment|stars, name ≤ 100, reply ≤
4096, ≤ 20 per rating and kind, per-field `review_template.*` codes); routes
`GET/POST reviews/templates`, `PUT/DELETE reviews/templates/{id}`, licence
required. Templates are shared by every location (owner's choice). The table
goes on uninstall only with "Delete data on uninstall" on.

**Free:** `hooks/useTemplates` gives the card and the reply dialog the
owner's templates with Premium, or the samples without. The card (split per
the 150-line rule into `templates/RatingTabs`, `TemplateItem`,
`TemplateCount`, `CardActions`, `TemplateFields`, `InsertDetail`,
`DialogFooter`) adds, edits and deletes (delete asks once); the server's
messages show under each field; the reply dialog's quick templates are the
owner's. `ProTemplatesCard` is removed. The help line now says templates are
shared by all locations. Import from CSV stays disabled ("coming soon").

**Verified:** Premium database `templates.php` 31 (dbDelta idempotent, every
rule, the limit and the other kind's own 20, moving into a full rating,
404s, routes with and without a licence, uninstall keeping or dropping the
table), mutation-tested (limit off by one, kind unchecked, no text maximum,
moving into a full rating, uninstall ignoring the setting, order). Browser
with Premium: empty save showed "Give the template a name." / "Write the
reply."; a template saved, filled the reply dialog ("Hi shahjalal, thank you
for visiting us!" — not sent), was renamed and deleted (list back to empty);
without Premium the sample preview, Save disabled, no Delete.

## Step 83 — Review auto-reply (without AI)

From the FHReviews design (`Product roadmap priorities – FHReviews.html`),
everything except the AI parts, which come later.

**Premium:** `AutoReplier` (WP-Cron every 10 minutes while on: sync reviews,
answer the due ones through the free `ReviewReply::save()`), `AutoReplySettings`
(on, scope new|all, rules per rating × comment|stars = template|builtin|off),
`ReplyText` (built-in replies + placeholders, mirroring `lib/replies.js`),
`AutoReplyLog` + table `fhintpremium_auto_replies` (one row per review; sent
count; retries up to 3), route `GET/PUT reviews/auto-reply`, feature
`reviews.auto_reply`. DB 1.2.0; deactivation clears the event; uninstall
removes the option (and the table with "Delete data on uninstall").

**Free:** the band on Reviews (Active/Paused, sent count, Set up, a switch
that saves at once; without Premium a Premium pill and Unlock/Activate), the
"Set up auto-reply" dialog (switch, Which reviews, the How to reply grid with
My templates / Built-in reply / Don't reply, "N templates take turns", "No
templates yet. Add one" opening the template editor and coming back with the
draft kept, the 1–2 star advice, "N of 10 review kinds get a reply"), and
"Sent by auto-reply" on replies it wrote. Left out: AI reply, AI writing
style, AI credits.

**Bug fixed on the way (both sides):** filling a reply for an anonymous
reviewer left "Thanks for the 4 stars,!" and ", we're sorry…"; a comma
before `!.?` and a leading comma are now removed, and the first letter
capitalised.

**Verified:** Premium `autoreply.php` 48 (defaults, every validation, `since`
on switch-on, first names and empty placeholders, due reviews by scope /
rule / rating / removed / replied / limit / order, template rotation, a run
putting both replies to Google with the right text, nothing twice, failure
logged and retried to the limit, off and no-licence send nothing, schedule
follows the switch, route and uninstall), mutation-tested (scope ignored,
retry forever, answering twice, no rotation, no licence check, newest
first, template rule unchecked, `since` not set). Browser (real admin): the
band, the dialog, Add one → template saved → back with the rule kept, Save
while off, the switch on and straight off (no event left, nothing sent),
the label (temporary log row, removed). Test data removed; auto-reply left
off.

How it works, end to end: `docs/AUTO-REPLY.md`.

## Step 94 — Auto-reply: never twice when runs overlap; templates in use

Review of the auto-reply commits (31bd946, Premium d6b5a95) against
`docs/AUTO-REPLY.md` found two bugs; both fixed in Premium.

1. **A review could be answered twice.** The sender posted the reply, then
   wrote the log row, so two overlapping runs (a run can outlast WP-Cron's
   60-second lock) could both answer it — the second overwriting the first,
   perhaps with another template, and skewing template turns. Now
   `AutoReplyLog::claim()` takes the review first: the unique-key insert as
   `sending`, or one conditional update of a `failed` row; only the claimer
   sends (`AutoReplier::answer()`, public for the test). `due()` skips a
   review another run is sending; a claim older than 15 minutes
   (`STUCK_AFTER`) can be taken over. `CreateAutoRepliesTable` documents
   the `sending` status (no column change).
2. **Deleting a template could lock the settings.** With a *My templates*
   rule left without templates, every save — even the band's on/off switch
   — was refused (`auto_reply.rule.no_templates` checked all ten cells).
   Now `Templates::delete()` refuses the last template of a rating and kind
   whose rule uses templates (`409 fhintpremium_template_in_use`, message
   in `lib/errors.js`), and `AutoReplySettings::save()` checks only the
   cells a save sets.

**Verified:** Premium auto-reply 63 (+15), mutation-checked — sending
without the claim, claiming any row, never taking over a dead claim,
deleting the last template in use, and checking every cell on save each
fail the suite. Two tests first passed against broken code and were fixed:
the race test went through `run()`, whose `due()` already skipped the
claimed review (now `due()` then `answer()`, as two real runs would), and
a second claim in the same second changed no row so MySQL reported 0 rows
either way (the first claim is aged 30 s). Templates 31, posts 66 + 17,
schema 253 + 286, requirements 18; PHPCS, ESLint, both builds clean.

## Step 95 — Auto-reply: one chosen template per rating; no built-in reply

Owner's decisions on auto-reply, built across both plugins:

1. **AI reply, coming soon.** Each cell of "How to reply" lists *AI reply*,
   disabled, with the *Coming soon* badge (`SoonTag`). The server still
   refuses `ai`.
2. **Defaults to Don't reply.** `AutoReplySettings::defaults()` sets every
   cell `off`.
3. **No built-in reply.** Removed from the cell options, `SOURCES`,
   `AutoReplier::choose()` and `ReplyText` (`builtin()` deleted). A saved
   `builtin` rule reads as `off`, so nothing goes out until the owner
   chooses again. The table keeps `builtin` on older rows. The manual reply
   dialog's suggested replies (`lib/replies.js`) are untouched.
4. **My templates → choose one.** Choosing *My templates* shows a second
   list with that rating and kind's templates; the chosen id is saved in a
   new `picks` setting and sent every time (no more taking turns —
   `AutoReplyLog::template_turns()` removed). One template is chosen at
   once; "Add one" chooses the new template. Save is refused without a
   choice (`auto_reply.rule.pick_template`, new in `lib/errors.js`). A
   chosen template can't be deleted or moved to another rating or kind
   (`fhintpremium_template_in_use`).
5. **CSV import removed** from the Reply templates card (`CardActions`),
   and **Add a template** moved to the top of the card, above the rating
   tabs.

UI: Base UI selects (`components/ui/select`) in a new `RuleCell.jsx`;
`RulesGrid` is layout only; helpers in `pages/reviews/lib/autoReply.js`.

**Verified:** Premium auto-reply 75, mutation-checked — skipping the
rating/kind check on a pick, never treating a template as in use, not
saving picks, and allowing `builtin` each fail the suite. Templates 31,
posts 66 + 17, schema 286, requirements 18; PHPCS, ESLint, both builds
clean. In the browser against a mocked API: defaults all Don't reply; AI
reply disabled with its badge; the template list shows only that rating
and kind; Save without a choice is refused; the PUT carries
`rules` + `picks`; reopening shows the saved choices; "Add one" comes back
with the new template chosen; no Import from CSV button.

## Step 96 — Cron health: warn when background jobs stop

WP-Cron runs only on site requests, so on a quiet site, behind a full-page
cache, or where the site can't call itself, auto-reply and scheduled posts
stop without a word. Action Scheduler was considered and rejected: it
needs the same requests, or a server cron, to run.

- **Premium** `App/Core/CronHealth.php`: `seen( $job )` records each run
  (first thing in `AutoReplier::run()` and `Scheduler::run()`, before the
  licence check); `state()` reports per job `last_run`, `next_run` and
  `late` — WP-Cron's next run is over 20 minutes past and the job has work
  (auto-reply on / a post scheduled; asked only when overdue) — plus `disabled`
  (`DISABLE_WP_CRON`) and the site's `cron_url`. Sent as `pro.cron` in the
  bootstrap data; the option is removed on uninstall.
- **Free**: `components/cron/CronWarning.jsx` (amber warning: "Auto-reply
  has not checked for reviews in 3 hours.", **How to fix**) under the
  auto-reply band and at the top of Posts; `CronGuide.jsx` (host cron line
  for this site with Copy, a free online cron service, `DISABLE_WP_CRON`);
  `lib/cron.js`. Nothing shows while jobs run on time.

**Verified:** Premium `tests/Integration/cron.php` 14 and the
requirements smoke test 19 (AppData carries `cron`), mutation-checked —
no grace period, warning without work, recording the run after the
licence check, and posts never "needed" each fail. Auto-reply 75, posts
66 + 17, templates 31; PHPCS, ESLint, both builds clean. Browser (mocked
API): the warning on Reviews and Posts with the right wording and hours,
the guide with the site's own cron line, and no warning when on time.

## Step 97 — Auto-reply: large backlogs

A load test (1,000 unanswered reviews, Google faked) showed auto-reply
works at that size, but three things would hurt on a real host. All three
fixed, plus a bug found on the way.

1. **Bug (free): a capped read marked reviews removed.** `ReviewSync`
   called `mark_removed_for_location()` after its 20-page cap, so on a
   location with more than 1,000 reviews every older stored review was
   marked removed. Now only a read that reaches the last page marks
   removals. New `$max_pages` argument on `ReviewSync::run()` (clamped to
   1–20). Covered by the new `tests/Integration/review-sync.php` (10).
2. **Light reads (Premium).** Auto-reply reads the newest 2 pages
   (`QUICK_PAGES`) on most runs and every page once a day
   (`AutoReplyState`, option `fhintpremium_auto_reply_state`) — about 2
   Google requests a run instead of up to 20 per location.
3. **Time budget (Premium).** A run stops sending after 20 s
   (`TIME_BUDGET`, filter `fhintpremium_auto_reply_time_budget`), always
   after at least one; the rest go next run.
4. **Daily limit for older reviews.** New setting `daily_limit` (0 | 25 |
   50 | **100** | 200; `auto_reply.daily_limit.invalid`) shown as "Older
   reviews per day" (`DailyLimit.jsx`) under *New and unanswered*, with
   today's count (`older_today`). `due()` now puts new reviews first, then
   older ones up to what is left of the day's limit.

**Verified:** Premium auto-reply 95, mutation-checked — no budget, a
budget that can send nothing, the limit ignored, older reviews first, not
counting older replies, always a full read, the full read not recorded,
and (free) a capped read marking removals each fail it. Free review-sync
10, mutation-checked (always removing, ignoring the page limit, no clamp).
All smoke suites, both PHPCS, ESLint and builds clean. Browser (mocked
API): the limit appears with *New and unanswered*, defaults to 100 a day,
and saves `daily_limit`.

**Load test** (1,000 older reviews, no daily limit, Google faked, with
reads): at 0.5 s a request, 51 runs, all answered once, about 11 s and
48 MB a run, the full-read run stopping at 20 s after 19 replies.
At 1 s a request: 57 runs, all answered once, about 20 s a run (the budget
holding every run to 18 replies, the full-read run to 1), 48 MB.

## Step 98 — Reply placeholders: right values, no broken replies

A check of every placeholder against real reviews found five problems;
all fixed, in both the server filler (Premium `ReplyText`, auto-reply) and
the reply dialog's (`lib/replies.js`), which agree on 17 compared cases.

1. **`{{business_keyword}}` was always empty.** Now the linked location's
   category, else the business's, read mid-sentence ("dentist"); none for a
   listing not linked to FoundHint (it may be another business).
2. **`{{location_city}}` was empty for an unlinked listing.** Now falls
   back to the city on Google's address (`storefrontAddress.locality`,
   new `GoogleLocationRepository::payload()`).
   Both come from the new free `App\Review\ReplyContext`, sent to the
   Reviews screen as `locations[].reply`. The reply dialog now fills from
   the **review's own listing**, not the location in the bar.
3. **Typos.** `{{ reviewer_name }}` was posted with its braces and
   `{{name}}` vanished. Now spaces and capitals are accepted, and a
   template with an unknown placeholder is not saved
   (`review_template.text.unknown_placeholder`).
4. **Lower-case names** ("shahjalal") now get their capital.
5. **Google's limit**: `{{review_text}}` is shortened with "…" (whole
   letters) when the reply would pass 4,096 bytes.

A value still missing (no city anywhere, an unlinked listing's keyword)
would break the sentence, so **auto-reply does not send that reply**: it is
logged failed with the reason (`ReplyText::missing()`, Logger event
`auto_reply.missing_value`) and retried up to 3 attempts. The reply dialog
fills it and says which detail was left out (`reply/QuickTemplates.jsx`).
`ReplyDialog.jsx` was split (`QuickTemplates`, `ReplyField`, `ReviewQuote`)
from 239 to 146 lines.

**Verified:** Premium `tests/Smoke/reply-text.php` 24, mutation-checked
(no capital, no spaces, case-sensitive, no cut, city not required, unknown
check without trimming, keyword not lowered); free `review-sync.php` 17
with `ReplyContext` (no Google-city fallback, keyword for unlinked
listings, business over location each fail). PHP and JS fillers compared
on 17 cases: identical.

## Step 99 — Test suites must not touch the site's Google connection

The 1,000-review load test (step 97) wrote fake Google tokens into the real
options table for 30 minutes (a swapped `$wpdb->prefix` does not swap
`$wpdb->options`). At 08:48 a real WP-Cron run on the dev site used them;
Google refused, `Connection` logged `google.grant_revoked` and cleared the
tokens; the test's restore then did nothing (its cached copy said the row
existed, so `update_option()` ran an UPDATE on a deleted row). The dev site
lost its Google connection — reconnect it on the Google screen.

Fixed in every database suite that fakes Google (`review-sync.php`,
Premium `autoreply.php`, `posts.php`): tokens are kept in memory through
`pre_option_` / `pre_update_option_fhint_google_tokens`, never written, and
`fhint_google_tokens` is no longer restored (it is never touched). Restores
now `wp_cache_flush()` first (also `cron.php`). `posts.php` restores
`fhintpremium_cron_seen`, which its sender run writes. Verified: with the
real token row absent, all five suites pass and the row is still absent
afterwards. The rule is in `CLAUDE.md`.

## Step 100 — Auto-reply and templates per Google listing

Owner's decision: each location's auto-reply is its own — enabling it, its
rules and its templates for one Google listing must not affect another.
Chosen: a template library per listing; settings follow the location bar.

- **Templates (Premium DB 1.3.0)**: new `location_name` column (+ key);
  limit 20 per listing, rating and kind; a template must name a listing
  FoundHint has read (`review_template.location.invalid`) and never moves to
  another. `GET reviews/templates?location_name=` (none without one).
  Upgrade `Installer::templates_to_listings()` copies each older template
  to every listing (first keeps it), idempotent.
- **Settings**: `AutoReplySettings` holds `{ listings: { name: set } }` —
  `get( $name )`, `save( $name, … )` (`auto_reply.location.invalid`),
  `enabled()`, `any_on()`. A pick must be the listing's own template.
  Older single settings are not carried over: each listing is switched on
  on its own. `AutoReplyState` counts the daily limit per listing;
  `AutoReplyLog::sent_count( $name )`.
- **Sender**: reads Google only for listings that are on; `due()` takes
  the enabled sets and answers each review by its listing's set.
- **Route**: `reviews/auto-reply?location_name=` (always returns `listings[]`
  in brief); PUT requires `location_name`.
- **UI**: `useTemplates( locationName )`, `useAutoReply( locationName )`
  follow the bar's listing; the reply dialog loads the review's own
  listing's templates; a new template carries the listing.
  A location with no Google listing has no Reviews screen, so a listing must
  be linked to a FoundHint location to be set up (an "all listings" summary
  was built, found unreachable, and removed).

**Verified:** Premium auto-reply 118 (+18: one listing on leaves another
off; settings for an unknown listing refused; another listing's template
refused even of the same rating; each listing answered with its own
template; switching one off leaves the other on and sends nothing for it;
daily counts per listing; GET summary; PUT without a listing refused; the
template copy and its re-run), templates 38. Mutations caught: any
listing's template accepted, every listing treated as on (with the due()
guard also removed), shared template limit, GET ignoring the listing,
migration not copying, a shared daily count. Browser (mocked API): the bar's
listing drives the band, templates and the switch's PUT
(`location_name: locations/1`); a new template is saved with its listing.
Dev site upgraded: its template exists once per listing; dbDelta clean;
auto-reply off for both listings until switched on.

**Fix after step 100 — "No route was found" on plain permalinks.** The new
`?location_name=` queries were appended to the Premium base with a raw `?`;
on a site with plain permalinks the base is already
`index.php?rest_route=/fhint-premium/v1`, so the second `?` made WordPress
answer `rest_no_route` (templates and auto-reply could not load or save).
New `proUrl( path, params )` in `lib/pro.js` (moved from
`schemaManagerApi`) picks `&` or `?` from the base; `autoReplyApi` and
`reviewTemplatesApi` use it. Verified on the dev site (plain permalinks):
the old shape answers 404 `rest_no_route`, the new one reaches the route.
The mocked browser harness uses pretty URLs, which is why it passed —
check Premium query strings against a plain-permalink site.

**Templates card copy.** It still said "Templates are shared by all your
locations"; it now says they belong to this location and each location has
its own. Checked in the harness with two linked locations: switching the
location in the bar reloads that location's templates and auto-reply
settings (`?location_name=locations/1` → `locations/2`) without a page
reload.

## Step 101 — Release FoundHint 1.2.3 and Premium 1.0.2

Versions bumped in each plugin's header and constant, `package.json`,
`package-lock.json` and `readme.txt` (stable tag). Premium's
`FHINTPREMIUM_MIN_FREE_VERSION` is now 1.2.3 (the per-location screens,
`ReplyContext` and short review reads); its readme says so. Changelogs and
FoundHint's upgrade notice cover auto-reply and per-location templates, the
cron warning, the placeholder fixes, the review-sync fix, the CSV import
removal, the Schema screen refresh (356b8cf) and Premium's uninstall fix
(004051d). FoundHint's feature list gains review auto-reply (Premium), and
"Coming soon" now names AI review replies instead.

**Verified:** all smoke and database suites, both PHPCS, ESLint and the
build pass; the dev site reports FoundHint 1.2.3 / Premium 1.0.2 with no
requirements problem. Release order: FoundHint 1.2.3 first.

**No sample templates without Premium** (merged into 1.2.3).
`useTemplates()` returns none without `reviews.templates`;
`sampleTemplates()` is gone from `lib/templates.js`. The Reply templates
card shows `TemplatesUpsell` (what templates do, Unlock with Premium /
Activate licence) instead of tabs and a list, and the reply dialog offers
only the built-in reply. Checked in the harness with Premium off and on.

## Step 102 — Plugin Directory review: activation, CSS, React

The plugin was closed on WordPress.org (review of 8 Nov 2026). What the
review and Plugin Check found in the code, and what changed:

**Indexes past 767 bytes.** `google_reference.entry` (1,192 bytes as
utf8mb4), `services.business_location_slug` (816) and
`location_attributes.location_attribute` (772) were over the limit of older
InnoDB setups. Their columns hold ASCII only (Google ids, WordPress slugs),
so they are now `CHARACTER SET ascii` — one byte a character, no column
shortened. dbDelta compares only the type, so existing installs are left
alone. `ReferenceRepository::replace()` skips a non-ASCII id and
`ServiceRepository::unique_slug()` percent-encodes one. `schema-format`
now measures every index (mutation-tested on each of the three). Against
MySQL: the old services table fails `ROW_FORMAT=COMPACT` with "Specified
key was too long"; the new tables create, and a second dbDelta is empty.

**Activation.** Fresh install on its own prefix: every table, no output,
no PHP notices.

**Unused table removed (DB 0.20.0).** `schema_page_index` was created on
every site but never read or written (the page map comes from the cached
graph). Its definition and registry entry are gone, and
`Installer::drop_unused_tables()` drops it on upgrade. The other 18 free
tables and Premium's two are each used by live code. `database.php` proves
the drop (and fails when the migration does nothing); the dev site upgraded
to 0.20.0 with the table gone and 18 present.

**CSS reached WordPress's admin menu.** Tailwind's preflight was global on
our screen (box-sizing and border colour changed on the admin menu and
toolbar). It now runs in `@scope (#fhint-app, [data-base-ui-portal],
[data-sonner-toaster])` (`src/admin/preflight-scoped.css`); in the browser
the admin menu and toolbar now compute the same as on the Dashboard.
`.modern-scroll` became `.fhint-scroll`.

**React from WordPress (guideline 13; Plugin Check `inlined_react_dom`).**
The bundles no longer carry React: `wp_scripts()` maps React, ReactDOM,
the JSX runtime and `@wordpress/i18n` to WordPress's scripts,
`vite/wp-require.js` serves react-redux's CommonJS `require("react")`, and
`vite/forward-refs.js` wraps `components/ui/` in `forwardRef` so Base UI's
refs survive React 18. `package.json` pins React 18.3.1 (WordPress 7.1's).
Requires WordPress 6.6 (`react-jsx-runtime`). A side effect: `__()` now
uses WordPress's `wp.i18n`, the one `wp_set_script_translations()` fills.

**Verified** with `SCRIPT_DEBUG` on (React's development build): all 14
screens render with no console error or warning; the auto-reply dialog and
its selects, the location menu, the Disconnect confirmation (cancelled),
the subtype combobox, a tooltip and the block editor's GBP Posting popup
open, anchor to their triggers and return focus. The Disconnect trigger's
fiber is a `forwardRef` whose ref reaches the button. `tests/Vite/
forward-refs.mjs` passes (255) and fails when the ref is not passed on or a
component is missed.

**Readme.** The description was 2,394 words, past what WordPress.org
shows; it is now 1,330 with the same features.

Plugin Check on the release build: the offloading error on
`PostMedia::is_temporary()` is a string test on a Google URL, nothing is
loaded; the 85 `UnescapedDBParameter` warnings are table names from
`Tables::name()`.

**Release 1.2.4.** Version bumped in the header, `FHINT_VERSION`,
`package.json` and the readme's stable tag; changelog and upgrade notice
cover the fixes above and the WordPress 6.6 requirement. Premium is
unchanged (it does not need 1.2.4).

## Step 103 — WordPress.org re-reviews (1.2.5–1.2.7) and approval

The plugin was **approved on WordPress.org** after the 1.2.7 submission
(reported 2026-12-11). Getting there took three more rounds:

- **1.2.5** (`9c8fe36`, `8f4b2fd`, `864a2bc`): every Premium screen, the
  `hasPro()` gating, licence state, upsell cards and "coming soon" banners
  removed (Guideline 5); the three schema tables dropped; the bundled
  Google category list replaced by a live search of Google's list
  (Guideline 1); text domain header restored; client secret encrypted;
  callback checks capability, then nonce, before reading anything.
- **1.2.6**: rejected — local saves still waited on a Google connection,
  and the callback wrote before verifying.
- **1.2.7** (`b5ec79e`): business details, locations, services and photos
  save without Google (`GoogleRequired` removed; `google_write_check` only
  on routes that call Google); guided setup can be filled in by hand; the
  callback writes nothing until its nonce passes.

The removed features — Schema Manager, review templates, auto-reply, post
scheduling, blog sharing, cron warnings — are to come back, in Premium
with its own screens and storage. The full list, where the old code is
(`backup/develop-pre-wporg-review`, not to be merged) and the rules for
bringing each back: [`REMOVED-FEATURES.md`](REMOVED-FEATURES.md). Notes
added to `AUTO-REPLY.md`, `POSTS-SCHEDULE-PLAN.md`, `SCHEMA-PLAN.md`,
`EXTENDING.md` and `NAVIGATION.md` say what in them no longer applies.

**Known gap:** Premium's schema code still refers to the free plugin's
`Tables::SCHEMA_*` constants and `CreateSchemaEntitiesTable`, gone since
1.2.5, so Premium needs its own tables before the Schema Manager returns.

## Step 104 — Schema is Premium, backend included (2026-12-12, unreleased)

The free plugin no longer builds or prints structured data: `App/Schema/`,
`Frontend/`, `GET /schema`, `schema_mode` and the audit's schema category
are gone, and the locked Schema screen shows sample content with no
request. Premium has its own `Markup`, `Ownership` and `Frontend\Schema`;
`Installer::adopt_schema()` copies the old `schema.mode` once. Details:
[`REMOVED-FEATURES.md`](REMOVED-FEATURES.md).
