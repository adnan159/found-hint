# FoundHint and FoundHint Pro

> **Where this stands (2026-12-12).** The model below is in use again for
> `schema.*`, `posts.schedule`, `posts.blog`, `reviews.templates` and
> `reviews.auto_reply`. `posts.ai` has no screen here: see [REMOVED-FEATURES.md](REMOVED-FEATURES.md).
> WordPress.org rejected this model once (Guideline 5).

> **Schema is different since 2026-12-13.** Its screens are built from
> `src/premium/` into the add-on and registered on `window.FHINTApp`; this
> plugin's release has no Schema Manager code. See *Screens the add-on
> brings* below.

**Apart from schema, all UI is in this plugin. FoundHint Pro (`../found-hint-premium`) is
server-side only** — REST routes, data, background jobs, limits. It has
no admin page, script or style of its own, and it never edits this plugin.

## How a Pro feature is built

1. **Pro (PHP):** the routes under `fhint-premium/v1` (guarded by this
   plugin's `manage_fhint` capability), tables, jobs. When the feature
   works, add its key to `FHINTPREMIUM\App\Core\Features::active()`.
2. **Free (React):** the screen, in this app, behind `hasPro( key )`
   (`src/admin/lib/pro.js`). Its endpoints go in their own file under
   `src/admin/store/api/` with absolute URLs from `proRestUrl()`
   (`schemaManagerApi.js`, `postScheduleApi.js`), its error codes in
   `src/admin/lib/premiumErrors.js`. Without the key, make no Premium
   request and draw it blurred or disabled, marked Premium.

The browser-side check is only about what to draw. The real gate is the
server: without Pro, the `fhint-premium/v1` routes do not exist.

## Screens the add-on brings

1. **Source:** `src/premium/`, entry `main.jsx`. It imports components from
   `@/…` (src/admin) as usual; they are copied into its bundle.
2. **Build:** `npm run build:premium` (or `dev:premium`) writes
   `../found-hint-premium/assets/build/app`; set `FHINT_PREMIUM_DIR` if the
   add-on is elsewhere. Premium's `plugin:prepare` runs it.
3. **Shared state:** the store, router, notices, chosen location and Media
   Library come from the app, not from a copy (`vite/shared-modules.js`,
   handed over on `window.FHINTApp.modules`). The build fails on a name that
   is not shared. Add it there and raise `Admin\Enqueue::APP_API`, and
   Premium's `AppBundle::NEEDS_APP_API` with it. Never remove a released name.
4. **Classes:** written `fhint:`, built as `fhintp:` (`vite/class-prefix.js`),
   so the two stylesheets cannot override each other.
5. **Register:** `window.FHINTApp.register( name, Component )`. Names offered:
   `schema` (the Schema screen) and `profile.social` (under the Business
   profile's links). A name in the bootstrap data's `extensions` makes the app
   wait for it.

| Installed | Schema screen |
|---|---|
| This plugin only | `SchemaIntro`: text, picture, link |
| Premium, licensed | The Schema Manager |
| Premium, no licence | "Activate your licence" (Premium's) |
| A Premium too old to bring it | `SchemaIntro` asking to update Premium |
| New Premium, this plugin too old (`APP_API` missing) | The older plugin's own screen |

## Hooks this plugin offers Pro

| Hook | Kind | What for |
|---|---|---|
| `fhint_loaded` | action | Pro wires its modules here (priority 20), after checking this plugin's version. |
| `fhint_limits` | filter | Plan ceilings (`App\Core\Limits`). Pro sets every one to 0 = unlimited. |
| `fhint_post_statuses` | filter `( $statuses )` | Statuses `GET /posts` accepts as a filter. |
| `fhint_post_list_args` | filter `( $args )` | What the posts list is narrowed by; `include` / `exclude` take row ids. |
| `fhint_post_presented` | filter `( $post )` | A post as the screen shows it; nothing is stored. |
| `fhint_post_needs_ready` | filter `( $ready, $existing )` | Hold a saved draft to the publishing rules. |
| `fhint_post_refused` | filter `( null, $post, $action )` | A `WP_Error` stops an `update`, `publish` or `delete`. |
| `fhint_upgrade_url` | filter | Where "Upgrade to Pro" links (`window.FHINT.upgrade_url`). |
| `fhint_admin_bootstrap_data` | filter | Pro adds `pro: { version, rest_url, features }` to `window.FHINT`, read by `src/admin/lib/pro.js`. The app's own keys cannot be removed or overwritten. Page source — never a secret. |

A Pro need that none of these covers gets one new, narrow, named hook,
listed here — not a general registry.

## Feature keys

| Key | Screen | Without Pro | With Pro |
|---|---|---|---|
| `reviews.templates` | Reviews sidebar, reply dialog | `TemplatesUpsell` in `TemplatesCard`; the dialog offers the free built-in reply (`QuickReply`) | The listing's own templates, editable, and offered in the dialog (`QuickTemplates`) — `fhint-premium/v1/reviews/templates` |
| `reviews.auto_reply` | Band at the top of Reviews | What it does, and a link to Premium | Switch, count, setup dialog and the "Sent by auto-reply" label — `fhint-premium/v1/reviews/auto-reply` (see `docs/AUTO-REPLY.md`) |
| `posts.ai` | Posts: "Write with AI" (header button and composer tab), "Make with AI" photo | disabled, `PRO` tag | — |
| `posts.schedule` | Posts composer: "Schedule" under When to publish, the "Publish on" picker | disabled, `PRO` tag; a post already scheduled shows its time read-only and "Needs FoundHint Premium to send", and can still be published now, changed or cancelled (`POST fhint-premium/v1/posts/{id}/unschedule`, which needs no licence) | The picker; saving calls `POST fhint-premium/v1/posts/{id}/schedule` `{ scheduled_at }` (site wall time). Shipped in Premium: the route, a 5-minute WP-Cron sweep (`fhintpremium_send_due_posts`) that claims each due post (`sending`) and sends it once (see `docs/POSTS-SCHEDULE-PLAN.md`) |
| `posts.blog` | Posts: "Share your blog on Google" card — a switch; a "GBP Posting" link after View under each published blog post (Posts → All Posts) that opens the composer on `#/posts?share=<id>`, and a "GBP Posting" button in the block editor's top bar that opens the same composer in a popup there (`src/editor`) | switch off and disabled, `PRO` tag; no link | Shipped: `fhint-premium/v1/posts/blog-sharing` (GET/PUT `{ enabled }`, answers `{ enabled, blog_posts }`; option `fhintpremium_blog_sharing`), `posts/blog/{id}` (the blog post as a draft). Premium adds the link (`Admin\BlogLink`), loads this plugin's editor bundle (`Admin\EditorButton`) and adds source `blog` |

| `schema.business` | Schema → 01 Organization and 02 LocalBusiness (main business) | Not in this plugin (`SchemaIntro`) | Editable tabs, their switches and the main-business choice; Premium's `fhint-premium/v1/schema/*` routes |
| `schema.locations` · `schema.services` | Schema tabs 03–04 | Not in this plugin | Editable tabs (shipped): the Locations list, setup and branch editor; services |
| `schema.website` · `schema.settings` | Schema tabs 05–06 | Not in this plugin | Website structure rows; header output, "Who publishes it", live check, What goes where, SEO plugins (shipped) |
| `schema.output` | Front-end markup | None: the free plugin prints no schema | Premium prints each page's graph (shipped); "Add to my site header" off prints nothing |

Premium keeps all of this itself: the Schema Manager's tables and settings,
and the post schedule. To this plugin a scheduled post is an ordinary
`draft`; Premium shows it as `scheduled` through the filters above. Turn
Premium off and it is a draft again, never sent.

