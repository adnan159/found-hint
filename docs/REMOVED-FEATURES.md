# Features removed for WordPress.org

FoundHint is **approved on WordPress.org** (reported 2026-12-11, after the
1.2.7 submission). To get there, several features were taken out of this
free plugin in 1.2.5–1.2.7. They are removed **for now**, not dropped: the
plan is to bring them back. This page lists what went, where the code is,
and the rules a returning feature must follow so the plugin is not closed
again.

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
- **The Schema screen** now shows the JSON-LD the site actually prints,
  why anything is missing, and who publishes it — no locked preview.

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
2. **Storage:** Premium owns its tables and settings. Its schema code
   still refers to this plugin's `Tables::SCHEMA_ENTITIES`,
   `SCHEMA_SERVICE_PROVIDERS` and `SCHEMA_SERVICE_AREAS` and to
   `CreateSchemaEntitiesTable` — **none exist since 1.2.5**, so Premium's
   schema features cannot store anything until Premium creates its own
   tables.
3. **Hooks:** if Premium needs a way in, add a narrow, generic,
   documented filter here (like `fhint_schema_document`,
   `fhint_post_sources`), described without mentioning Premium.
   Allowed today: `fhint_limits`, `fhint_schema_document`,
   `fhint_schema_placement`, `fhint_post_sources`,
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
| Schema Manager | Removed from free; Premium needs its own screens and tables |
| Review reply templates | Removed from free; Premium needs its own screens |
| Review auto-reply | Removed from free; Premium needs its own screens |
| Post scheduling | Removed from free; Premium needs its own screens |
| Share your blog on Google | Removed from free; Premium needs its own screens and editor bundle |
| Cron warnings | Removed from free |

Update this table as each feature returns.
