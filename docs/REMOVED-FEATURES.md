# Features removed for WordPress.org

FoundHint is **approved on WordPress.org** (reported 2026-12-11, after the
1.2.7 submission). To get there, several features were taken out of this
free plugin in 1.2.5–1.2.7. They are removed **for now**, not dropped: the
plan is to bring them back. This page lists what went, where the code is,
and the rules a returning feature must follow so the plugin is not closed
again.

> **2026-12-12 — all five are back.** The owner chose to return the **Schema
> Manager**, **post scheduling**, **reply templates**, **auto-reply** and
> **blog sharing** as Premium screens inside this plugin, blurred, disabled or shown as a
> Premium card without the add-on, with their whole server side in it. That is the pattern review P0TDX380610HGN closed the
> plugin for, so a release carrying them can be closed again. The rules
> under *Bringing a feature back* are the safe route and still hold for
> every other feature.
>
> **2026-12-13 — schema no longer follows that pattern.** Its screens are
> built into Premium and are not in this plugin's release. The other four are
> still locked screens here.

## Why they were removed

| Problem the reviewers raised | Guideline | Fixed in |
|---|---|---|
| Premium screens shipped inside the free plugin and shown locked, blurred or behind "Unlock with Premium" (review ID P0TDX380610HGN) | 5 — trialware | 1.2.5 |
| Bundled Google category list had no licence | 1 — GPL | 1.2.5 |
| Local saves (business, profile, locations, services) blocked until Google was connected (raised on 1.2.6) | 5 — trialware | 1.2.7 |
| Google sign-in callback wrote a notice and a log row before checking the nonce (raised on 1.2.6) | security | 1.2.5–1.2.7 |

The fixes are in commits `9c8fe36` (1.2.5), `8f4b2fd`, `864a2bc`, and
`b5ec79e` (1.2.7). The project memory note
`wporg-review-google-not-required` records the 1.2.6 rules.

## What was removed

All of these were **FoundHint Premium** features whose screens lived in the
free plugin. Premium's server side (`../found-hint-premium`) still has
their routes and logic; only the screens, the free plugin's storage for
them and the "is Premium active?" plumbing were removed.

| Feature | Free plugin code removed | Premium server code | Doc |
|---|---|---|---|
| **Schema Manager** — six tabs (Organization, LocalBusiness, Locations, Services, Website structure, Settings), per-tab switches, overrides, live preview | `src/admin/pages/schema/` components, hooks and lib (75 files); `store/api/schemaManagerApi.js`; tables `schema_entities`, `schema_service_providers`, `schema_service_areas` | `API/Schema.php`, `App/Schema/` | [SCHEMA-PLAN.md](SCHEMA-PLAN.md) |
| **Review reply templates** | `pages/reviews/components/templates/`, `hooks/useTemplates.js`, `lib/templates.js`, `store/api/reviewTemplatesApi.js` | `API/ReviewTemplates.php`, `App/Review/` | [AUTO-REPLY.md](AUTO-REPLY.md) |
| **Review auto-reply** | `pages/reviews/components/autoreply/`, `hooks/useAutoReply.js`, `lib/autoReply.js`, `store/api/autoReplyApi.js` | `API/AutoReply.php`, `App/Review/` | [AUTO-REPLY.md](AUTO-REPLY.md) |
| **Post scheduling** | `store/api/postScheduleApi.js`, composer schedule parts, the unschedule route, `scheduled_at` handling and the `sending` guard | `API/PostSchedule.php`, `App/Post/` | [POSTS-SCHEDULE-PLAN.md](POSTS-SCHEDULE-PLAN.md) |
| **Share your blog on Google** — "GBP Posting" in Posts → All Posts and the block-editor button | `includes/Admin/BlogSharing.php`, `includes/Admin/EditorAssets.php`, all of `src/editor/`, `vite.editor.config.js`, `store/api/postBlogApi.js`, `hooks/useBlogShare.js`, `wordpress_post_id` handling | `API/PostBlog.php`, `App/Post/` | [POSTS-SCHEDULE-PLAN.md](POSTS-SCHEDULE-PLAN.md) |
| **Background-task (cron) warnings** on Reviews and Posts | `components/cron/`, `lib/cron.js` | `App/Core/CronHealth.php` (data sent through `Admin/AppData.php`) | — |

**Plumbing removed with them:** `lib/pro.js` (`hasPro()`),
`components/ProFeature.jsx`, `store/api/proApi.js`, licence state in
`window.FHINT`, every upsell card ("Unlock with Premium", "Activate
licence", locked previews, Premium pills),
`components/ComingSoonBanner.jsx` and the "coming soon" banners, and
"plan" quota wording.

**Changed, not removed:**

- **Business categories** are searched in Google's own list, live, instead
  of a bundled copy (`includes/App/Google/data/google-categories.json` and
  `scripts/update-google-categories.cjs` are gone). Without Google the
  search returns nothing, but a category typed by hand is still saved; it
  just cannot be sent to Google.
- **Google is no longer required for local data** (1.2.7):
  `components/GoogleRequired.jsx` is gone. Business details, locations,
  services and photos save without a connection; only routes that send to
  or read from Google use `google_write_check`.
- **The Schema screen** showed the JSON-LD the site prints, why anything
  was missing, and who publishes it, from 1.2.5 to 1.2.8. Removed
  2026-12-12 (unreleased): the owner made the screen Premium.
- **The schema itself** (removed 2026-12-12, unreleased; owner's decision):
  the free plugin printed LocalBusiness JSON-LD for every location. Gone:
  `App/Schema/` (`Graph`, `Ownership`, `SchemaCache`), `Frontend/`,
  `GET /schema`, the `schema_mode` setting, the audit's schema category and
  its three rules, and the hooks `fhint_schema_document`, `_placement`,
  `_graph`, `_locations` and `_render`. Premium took over what it needs
  (`App\Schema\Markup`, `Ownership`, `Frontend\Schema`, its own `mode`
  setting). **A free site stops printing schema when it updates.** The old
  code is in git before that change.

## Where the old code is

The branch **`backup/develop-pre-wporg-review`** (on `origin`) is the
develop branch at 1.2.4 (`34976e0`), before anything was removed. Copy
files from it:

```bash
git show origin/backup/develop-pre-wporg-review:src/admin/pages/reviews/hooks/useAutoReply.js
git diff origin/backup/develop-pre-wporg-review develop --name-status
```

**Never merge that branch back.** It predates every review fix: it would
restore the trialware screens, the Google gating, the unverified callback
and the bundled category list in one go — each a reason the plugin was
closed or rejected.

## Bringing a feature back

A returning feature goes into **FoundHint Premium**, complete, or into
this plugin **fully working for free**. There is no middle ground: nothing
in this plugin may be locked, limited, greyed out, blurred or shown
"until you upgrade" (Guideline 5). See *Free/Pro* in `CLAUDE.md`.

**Into Premium (the usual route):**

1. **Screens:** Premium ships its own admin bundle on its own screen.
   Take the components from the backup branch into Premium's build; they
   must not be added back here behind a check.
2. **Storage:** Premium owns its tables and settings (since its DB 1.4.0
   that includes the Schema Manager's three tables and the post schedule).
3. **Hooks:** if Premium needs a way in, add a narrow, generic,
   documented filter here (like `fhint_post_sources`), described without mentioning Premium.
   Allowed today: `fhint_limits`, `fhint_post_sources`,
   `fhint_admin_bootstrap_data`.
4. **Release order:** ship the free release Premium depends on first, and
   raise `FHINTPREMIUM_MIN_FREE_VERSION` (currently 1.2.2).

**Into the free plugin:** only if the whole feature works without
Premium, without a licence and without Google for anything that is local.

**Every returning feature, either way:**

- No local feature waits on Google. Only a route whose job is a request
  to Google may use `google_write_check`.
- Any `admin-post` or `$_GET` handler checks capability, then
  `wp_verify_nonce()`, before it reads or writes anything else.
- No bundled third-party data without a GPL-compatible licence.
- Run Plugin Check on the installed release (folder `foundhint-local-seo`)
  and test on a clean WordPress with `WP_DEBUG` on before submitting.

## Status

| Feature | Status |
|---|---|
| Schema Manager | **Moved out** (2026-12-13, unreleased): source in `src/premium/schema`, built into Premium and left out of this plugin's release; here only a description and a link (`SchemaIntro`); tables, settings, routes and the printed markup in Premium; the free plugin prints none |
| Review reply templates | **Back** (2026-12-12, unreleased): the card, editor and quick templates here; table, rules and routes in Premium. Without it the dialog keeps the free built-in reply |
| Review auto-reply | **Back** (2026-12-12, unreleased): the band and setup here; settings, sender and log in Premium |
| Post scheduling | **Back** (2026-12-11, unreleased): composer controls here; the schedule table, sender and cancelling in Premium |
| Share your blog on Google | **Back** (2026-12-12, unreleased): the card, the composer hand-off and the editor popup (`src/editor`) here; the switch, the "GBP Posting" link and loading the popup in Premium (`Admin/BlogLink`, `Admin/EditorButton`) |
| Cron warnings | **Back** on Posts and Reviews |

Update this table as each feature returns.
