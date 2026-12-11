# Dashboard — roadmap and build steps

Source: the "FoundHint Dashboard" design
(`Product roadmap priorities - FoundHint Dashboard.html`, the `FHOverview`
page shown for the `dashboard` screen). The ranking grid parts and the SEO
audit card come later — the audit itself is not finished yet; everything
else is built first.

This plan follows the WordPress.org rules the plugin was approved under
(see [REMOVED-FEATURES.md](REMOVED-FEATURES.md) and *Free/Pro* in
`CLAUDE.md`): nothing on the dashboard is locked, blurred, badged "PRO" or
counted against a quota.

## 1. What the design has, and when we build it

| # | Card (design order) | What it shows | Data | When |
|---|---|---|---|---|
| A | Header row | "A snapshot of how this profile is doing…", *Updated 2 hours ago*, **Refresh**, **Quick post** | Local; Quick post opens Posts | Phase 1 |
| B | Auto-post banner | Switch + "Configure" for queued posts | Post scheduling | **Not in free** — scheduling is a removed Premium feature |
| C | Grid visibility | Mini heat map, % of points at rank 1 / 2–5 / 6–10 / 11–20, change vs last scan | Ranking grid | **Later** (grid) |
| D | Customer activity | Profile views, Calls, Direction requests, Website clicks; ranges 7D 30D 3M 6M 1Y 18M Custom (design's 24M/36M dropped — no stored history); % vs previous period; "N of M days reported"; Google-delay note; error + retry | Google Performance API | Phase 3 |
| E | Activity trend | Line chart of the four series, toggles, ranges, hover tooltip, weekly points past 92 days; **Raw data** dialog with **Export CSV** | Google Performance API | Phase 3 |
| F | Visibility Score + trend | 0–100 composite: rank 40%, action rate 30%, completeness 20%, reviews 10%; monthly bars since joining | Needs grid rank | **Later** (grid) |
| G | Profile completeness | Ring %, label (Poor / Good / Almost there / Complete), missing items with **Fix**, the full checklist (18 items; design has 22) | Local profile + posts | Phase 1 |
| H | Reviews | Average rating, total, need a reply; reviews per month (6 months); latest 5 with Read more and **Reply** dialog | Local reviews table | Phase 1 |
| I | Top search terms | Terms people searched before finding the profile, times shown, change; Last month / 60 / 90 days; "Not ready yet" state | Google Performance API | Phase 4 |
| J | To-do | Tasks written from profile gaps, unanswered reviews, description quality, days since last post; **Fix / Reply / Create**; snooze 1 or 7 days, dismiss | Local | Phase 2 |
| K | Local rank heatmap | 5×5 grid for a search term, stats, **Run new scan** | Ranking grid | **Later** (grid) |
| L | SEO audit | Score / 100 on a red→green bar, trend, opportunities / passed / total, **Run audit** | Audit | Phase 1: **text-only "coming soon" card**; full card **later** (audit not finished) |
| M | Citations | Live / To do / Processing counts | Directories & NAP | **Later** (not built) |

**Left out of the free plugin (Guideline 5):**

- **B Auto-post** — post scheduling was removed from free for review; it
  returns only in Premium's own screens.
- **"AI suggest" and "N AI suggestions left this month"** in the reply
  dialog — AI replies are not built, and a monthly quota in free is the
  limited-feature pattern reviewers reject. The reply dialog keeps the
  built-in reply text the Reviews screen already has.
- From the surrounding shell (not this page, noted so it is not copied
  later): the **PRO** badges, "Upgrade to Pro", "See what Pro unlocks" and
  "Available on Pro" locked locations.

**Google-sourced cards without Google:** D, E and I show what they need in
plain words ("Connect Google to see how customers find you") and a
**Connect Google** button. Not greyed, blurred or shown with sample data —
the data exists only at Google, so this is an empty state, not a lock.
Every local card works with no connection at all.

## 2. Phases

### Phase 0 — Prepare (small)

1. Split `pages/dashboard/index.jsx` (317 lines) and `GetStarted` (312)
   under the 150-line rule: `dashboard/hooks/`, `dashboard/lib/`, one
   component per card. Today's audit card (`ScoreCard`) is replaced by the
   "coming soon" card in Phase 1 (decided: option C).
2. Decide what happens to today's cards: keep **Get started** above the
   grid of cards until setup is done (the design's setup screens are a
   separate page); fold **GoogleCard** into the header's connection state.
3. Shared card shell (title, "→" link, loading skeleton, error with
   **Try again**) so every card handles the three states the same way.

### Phase 1 — Cards from data we already have

No new Google calls. Each card loads on its own, so one failing card never
blanks the page.

1. **A — Header row.** "Updated …" is the newest of the cached reads;
   **Refresh** re-reads the dashboard and, when Google is connected and the
   cache is older than a limit, starts a background read (never on a
   front-end request). **Quick post** opens the Posts composer.
2. **G — Profile completeness.** A server-side checklist (one source of
   truth, reused by the To-do card, and by the audit once it is finished)
   over 18 items (the design's 22 minus Products, Menu, Reservation and
   Order links — see *Decisions*).
   Mapping to stored fields, and the open questions:

   | Item | From | Note |
   |---|---|---|
   | Business name, Primary / Additional categories, Description, Phone, Website, Opening date | business / location | — |
   | Keyword in description | description names the main category or the city | decided |
   | Opening hours | location_hours | — |
   | Logo, Cover photo, Other photos | media | — |
   | Attributes | location_attributes | — |
   | Services | services | — |
   | Appointment link, Messaging | `booking_links`: appointment, texting number, WhatsApp | either messaging field counts? |
   | ~~Menu / Reservation / Order link~~ | — | **dropped** — not stored |
   | Social profiles | social_profiles | — |
   | Recent posts | a post published in the last 7 days | decided |
   | ~~Products~~ | — | **dropped** — Google's API has no products |

   **Fix** goes to the screen and tab that holds the field.
3. **L — SEO audit, "coming soon" (decided).** A text-only card in the
   audit's place until the new audit is finished. Rules, so it is not the
   teaser pattern removed in 1.2.5:
   - title "SEO audit" and one plain sentence that a new audit is being
     built; may link to the existing SEO audit screen, which still works;
   - **no** button that does nothing, sample score, chart, blur, grey-out,
     lock icon, "PRO" or upgrade wording, and no date promise;
   - nothing about Premium — the audit is a free feature.
   This is a known, accepted risk (see 1.2.5 in
   [REMOVED-FEATURES.md](REMOVED-FEATURES.md)); keep it to this card, not
   a pattern for other unfinished parts.
4. **H — Reviews.** Average, total and "need a reply" from the reviews
   table (removed reviews excluded, as the Reviews screen does); reviews
   per month for 6 months, the current month marked "so far"; latest 5 with
   Read more past 120 characters; **Reply** opens the existing reply
   dialog (built-in reply text, no AI).
5. REST: extend `GET /fhint/v1/dashboard` with `completeness` and
   `reviews` blocks, or one route per card if the payloads grow. Update
   `includes/API/README.md` in the same commit.

### Phase 2 — To-do (J)

1. Rules, server-side, from the Phase 1 checklist plus: a 1–3★ review
   without a reply (oldest first), the count of reviews without a reply,
   description too short or without the city, no post in N days.
2. Snooze 1 day / 7 days / Dismiss, stored **per user** in user meta with
   an expiry (a preference, not entity data). A dismissed task comes back
   when its problem comes back, as the design says.
3. No "All tasks →" link yet: the card lists every open task itself. When
   the audit is finished, decide whether its findings and these tasks
   merge into one list (recommended: one rules source, two views).

### Phase 3 — Google performance data (D, E)

**New Google API: Business Profile Performance API** — enabled on
FoundHint Connect's project (2026-12-11); a site's own Google client needs
it enabled too. Same OAuth scope (`business.manage`). Free; the limit is
the project's quota, shared by every site on FoundHint Connect.

Checked against the real API (2026-12-11): every requested day comes back;
a day with nothing in it has **no `value`** (not "0"); the newest ~3 days
are empty because Google reports late; one request covers 500+ days.

**No table (decided).** Google is the store; the plugin keeps the last
answer in a transient.

1. **Client** — `App/Google/Performance.php` (built):
   `locations/{id}:fetchMultiDailyMetricsTimeSeries` for
   `BUSINESS_IMPRESSIONS_{DESKTOP,MOBILE}_{MAPS,SEARCH}` (summed into
   *Profile views*, `App/Performance/Metrics.php`), `CALL_CLICKS`,
   `BUSINESS_DIRECTION_REQUESTS`, `WEBSITE_CLICKS`.
2. **Cache** — one read per listing covers the last 18 months; the parsed
   days are kept in a transient for 12 hours, and every range is worked
   out from that. Switching ranges never calls Google. **Refresh** reads
   again, at most once an hour. Read from an admin REST request only —
   never a front-end request, no cron job.
3. **Gaps** — "reported up to" is the newest day with a value for any
   metric; later days are "not reported yet", earlier empty days are 0.
   No delay note on the dashboard (removed at the owner's request,
   2026-12-11): every window simply ends on the newest reported day.
4. **Ranges** — 7D 30D 3M 6M 1Y 18M and Custom, all inside the 18 months.
   **24M and 36M are dropped** (they need stored history). % change is
   shown only when the previous period of the same length also fits in
   the 18 months (so not for 1Y or 18M).
5. **D — Customer activity** cards with % vs the previous period;
   **E — Activity trend** chart (daily up to 92 days, weekly beyond),
   series toggles, keyboard-reachable tooltip, **Raw data** dialog and
   **Export CSV** (formula-safe cells, as the reviews export).
6. REST `GET /fhint/v1/dashboard/activity?range=&from=&to=&location_id=`
   (reads the cache, filling it on a miss) and
   `POST /fhint/v1/dashboard/activity/refresh` (rate-limited).
7. **Without Google** — both cards say so in words and link to the Google
   screen; no sample data.
8. **Readme** — add the Performance API to *External services* (what is
   sent, when, which endpoint), as the review requires.

### Phase 4 — Top search terms (I)

1. `locations/{id}/searchkeywords/impressions/monthly`, read when the card
   asks and cached for a day in a transient — **no table** (decided): the
   card shows at most 3 months and keeps no history.
2. Google gives low counts as a threshold ("under 15"), not a number: show
   it as such and leave it out of change figures.
3. Tabs map to whole months (Last month / 2 months / 3 months); the
   current month's terms arrive early the next month — the "Not ready yet"
   line names the date.

### Phase 5 — Finish and release

1. Loading, empty and error state for every card; `aria-live` for toasts;
   focus to the heading; no status by colour alone (chips carry text).
2. Responsive at WordPress's narrow admin widths.
3. Tests: smoke tests for the completeness checklist, task rules, range
   and change maths, partial-window rules; database suite for the cache
   and the routes, with Google answered in-process; mutation-check each.
4. Clean WordPress install with `WP_DEBUG` + `SCRIPT_DEBUG`, Plugin Check
   on the installed `foundhint-local-seo/` folder, then release.

### Later

- **With the audit:** the full L SEO audit card (score / 100 on the
  gradient with a marker, trend chip from `Trend::calculate()`,
  opportunities / passed / total, **Run audit**), replacing the "coming
  soon" card; the To-do card's "All tasks →" link.
- **With the ranking grid:** C Grid visibility, K Local rank heatmap and F
  Visibility Score (it is 40% average rank, so it waits for real scan
  data).
- **With Directories & NAP:** M Citations.

## 3. Decisions

Taken 2026-12-11 (the owner asked for the defaults):

1. **"Keyword in description"** passes when the description names the main
   category or the location's city.
2. **"Recent posts"** passes with a post published in the last 7 days.
3. **Products, Menu, Reservation and Order links** are dropped from the
   checklist: Google's API has no products, and the other three are not
   stored. The checklist has 18 items.
4. **No new tables.** Performance figures (Phase 3) and search terms
   (Phase 4) are read from Google and cached in transients. Snoozed and
   dismissed tasks live in user meta. (Changed 2026-12-11: the planned
   `fhint_performance_daily` table was dropped at the owner's request.)
5. **History** is what Google keeps (about 18 months); nothing is stored.
6. **Audit card:** text-only "coming soon" (option C) until the audit is
   finished.

Still open, decided with the audit: one list for audit findings and
dashboard tasks, or two; and whether a Recommendations screen exists.

## 4. Status

| Phase | Status |
|---|---|
| 0 Prepare | **Done** (2026-12-11): split into `hooks/`, `lib/`, `components/getstarted/`; shared `DashboardCard` frame; rendered output unchanged except 6 class names (`size-[17px]` → `size-4.25`, same size). `GoogleCard` (183 lines) and `ScoreCard` (323) are replaced in Phase 1. |
| 1 Local cards (A, G, H) + L "coming soon" | **Done** (2026-12-11). Server: `App\Dashboard\Completeness`, `App\Dashboard\ReviewSummary`, `ReviewRepository::monthly_counts()`, `GET /dashboard` gains `completeness` and `reviews`. Admin: `HeaderRow` (Google status, Updated, Refresh, Quick post), `completeness/`, `reviews/` (reply uses the Reviews screen's `ReplyDialog`), `AuditComingSoon`. Removed from the dashboard: the audit score card, Setup progress, the Google card (its status is now in the header row) and the Business / Locations / Services counts. Both cards come from one request, so a failed read shows the error on both. Tests: smoke (`mentions`, `month_keys`), database (no listing, linked listing, removed reviews, recent posts, the route), each mutation-checked. |
| 2 To-do (J) | **Done** (2026-12-11), no table. Server: `App/Dashboard/Tasks` (every rule in pure `build()`; `for_location()` reads stored rows, never Google), `TaskState` (user meta `fhint_dashboard_tasks`; a dismissal is forgotten once its task disappears, so a returning problem returns the task); routes `GET`/`POST /dashboard/tasks` (`API/DashboardTasks`, capability only). Rules: completeness gaps (Fix), the oldest unanswered 1–3★ review (Reply opens the dialog), unanswered count (Reply → Reviews), description missing / under 250 / no city (Fix), no live post in over 7 days when linked (Create). Admin: `tasks/` — `TasksCard` (5 shown, "Show all"; aria-live notice), `TaskRow` (priority in words for screen readers), `TaskMenu` (Snooze 1 day / 7 days / Dismiss; focus stays in the card). Placed beside Top search terms. Tests: smoke (rules, order, prune) and 8 in `database.php`, mutation-checked. |
| 3 Performance data (D, E) | **Done** (2026-12-11), no table. Server: `App/Google/Performance` (client), `App/Performance/Metrics`, `Activity` (window, period before, totals, change, points — pure), `ActivityCache` (transient, 12 h; refresh at most hourly), `ActivityReport`; routes `GET /dashboard/activity`, `POST /dashboard/activity/refresh` (`API/Activity`). Admin: `activity/` — `CustomerActivity`, `KpiCard`, `RangePicker`, `ActivityTrend`, `TrendChart` (+ `ChartTooltip`, keyboard arrows), `RawDataDialog` (CSV via the reviews export's formula-safe `csvText`), `ActivityNotice`; header Refresh also asks for a re-read. Readme *External services* names the Performance API. Tests: smoke (parse, query, from_google, windows, change, points) and `tests/Integration/activity.php` (25: cache, hourly limit, every state, guards), mutation-checked. Verified against the real API on the dev site. |
| 4 Search terms (I) | **Done** (2026-12-11), no table. Server: `App/Google/SearchKeywords` (client, ≤3 pages), `App/Performance/SearchTerms` (months, rows, change, new — pure), `SearchTermsReport` (a day per month range); route `GET /dashboard/search-terms` (`API/SearchTerms`). Admin: `searchterms/` — `SearchTermsCard` (design's segmented Last month / 60 days / 90 days in the title row), `TermsTable` ("Fewer than 15" for Google's thresholds; ↑/↓/New with words for screen readers), `PeriodTabs`. Placed beside where To-do goes. Readme names it. Tests: smoke (parse, query, ranges, ordering, change, new, empty state) and 11 more in `tests/Integration/activity.php`, mutation-checked. Verified against the real API: this listing's terms are all "fewer than 15". |
| 5 Finish and release | **Checks done** (2026-12-11); release itself is the owner's. Every card's error state forced (a test mu-plugin, removed) and "Try again" recovers; search terms names its own error; the shared not-linked sentence fits every Google card. Focus to the heading on route change confirmed. **Responsive:** the app shell now stacks FoundHint's sidebar above the content below 768px (it squeezed every screen to ~140px on phones); dashboard pairs cards from 1280px (`xl`), not 1024px (cards were 283px). No page-level sideways scroll on any screen at 375px. **Clean install** (WordPress 7.0.1, `WP_DEBUG` + `SCRIPT_DEBUG`, the release zip): activates with 15 tables, DB 0.20.0, empty `debug.log`, no React warnings; welcome → setup → dashboard with every Google card explaining itself. **Plugin Check** on `foundhint-local-seo/`: clean, every category. **Prepared as 1.2.8** (2026-12-12), tested on WordPress 7.2: upgrade from the public 1.2.7 keeps its data, every screen runs without console warnings, `debug.log` stays empty. |
| Later: full L | Waiting on the audit |
| Later: C, F, K | Waiting on the ranking grid |
| Later: M | Waiting on Directories & NAP |
