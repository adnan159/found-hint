=== FoundHint – Local SEO, Schema & Google Business Profile Manager ===
Contributors: foundhint
Tags: local seo, google business profile, local seo audit, multi location, google reviews
Requires at least: 6.6
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 1.2.11
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Local SEO plugin to manage Google Business Profile info, audits, reviews and posts for every location from your WordPress dashboard.

== Description ==

Your business info, locations and Google reviews in one place. Free multi-location support, and no Google Cloud project or API key needed.

## FoundHint – Local SEO Plugin to Get Found by Local Customers

**FoundHint** is a free **[local SEO plugin for WordPress](https://foundhint.com/)** that helps you manage your Google Business Profile info, audits, posts, multiple locations and reviews from your WordPress dashboard.

When your details are right everywhere, local customers find you, trust you and visit you. That is what [local SEO](https://foundhint.com/local-seo/) is really about.

[youtube https://www.youtube.com/watch?v=CDN625JkPXo]

## Why FoundHint?

Multiple locations are included for free, and no Google Cloud project is needed. Enter your business details by hand, or connect your Google Business Profile to import them and keep the two in sync.

* **Multi-location management**, run every branch from one WordPress dashboard, free.
* **Accurate business info with Google sync**, keep your website and Google Business Profile in step, and review every change before it's sent.
* **Local SEO audit**, find what's missing, sorted by severity and explained in plain words.
* **Review management**, read, filter and reply to Google reviews without leaving WordPress.
* **Google Business Profile posts**, publish Update, Event and Offer posts to each location, with a live Google preview.
* **Local SEO dashboard**, customer activity from Google, top search terms, profile completeness, reviews and a to-do list in one place.

Multiple locations, Google Business Profile sync, the audit and review replies are all included in the free version. No upsell to add your second branch.

## Business Information and NAP Consistency

Add your details once: name, business type and categories (from Google's own list), description with its earlier versions, phone numbers, email, website, opening date, price range, social profiles, booking and messaging links (appointment link, texting number, WhatsApp), hours, services, service area, logo, cover and gallery photos.

Your name, address and phone (NAP) are stored once and reused in your audit and your Google Business Profile, so they stay consistent everywhere.

## Multi-Location SEO Plugin for WordPress

Run many branches from one WordPress site, free, and switch between them from the bar at the top of every screen. Each location keeps its own address, map position, phone, website, opening hours, services, service area, photos, attributes and reviews. Built for franchises, chains and agencies.

**Opening hours:** set each day as Open, Closed or Open 24 Hours, with several periods per day for split hours, plus special hours for holidays and one-off dates.

**Services:** a name, description, price, currency, URL and status for each, matched to a ready-made service from Google's list for your category.

## Works Alongside Your SEO Plugin

FoundHint focuses only on local search: multiple locations, Google Business Profile sync and review replies, all free. Keep your current SEO plugin for content and on-page SEO, and let FoundHint handle the local side.

## Local SEO Audit and Health Score

A built-in local SEO checklist for WordPress. The audit checks your business and location details, opening hours, HTTPS, homepage availability, indexability and canonical URL, and your Google Business Profile connection, including whether the name and phone match your website.

Every issue is sorted by severity (**Critical**, **High**, **Medium**, **Low**, **Passed**) and explained in plain words. One simple health score, with a trend over time, shows your progress.

*Note: the Health Score shows your setup progress. It is not a Google ranking score and does not show your position in Google Search or Google Maps.*

**Safe fixes: Detect → Explain → Apply → Recheck.** A one-click fix appears only when the right value is already known, you preview it first, and the audit reruns straight away. Anything that needs your judgement stays a recommendation.

## Google Business Profile WordPress Plugin

* **One-click connection:** no Google Cloud project, client ID or API key needed. Each Google listing your account manages is linked to its own FoundHint location.
* **Website vs Google comparison:** name, description, phone, website, address, hours, categories, services and links side by side; you decide which version to keep.
* **Import from Google:** a guided import of your details, hours, services, service area and links. **Refresh from Google** reads attributes and photos and only fills fields that are empty here.
* **Send updates to Google:** business information, categories, hours and special hours, services, service area, attributes, links and photos. Review the changes first; anything left empty here is never sent as a deletion.

## Google Reviews in WordPress

See each location's reviews with the reviewer's photo and any photos they attached. Filter by rating, reply status and review status (live, edited or removed), search, page through 5 to 100 at a time and export to CSV. Post, edit or delete your reply without switching to Google. Reviews a customer later removes stay readable here, clearly marked, and no longer count toward your rating.

## Google Business Profile Posts

* **Update, Event and Offer posts**, with dates, coupon code and terms for offers, and buttons such as Book, Order online, Call now or Learn more
* **Live preview** of how the post looks on Google, updated as you type
* **Photos** from your Media Library or your Google gallery
* **Drafts**, editing and deleting live posts, and syncing posts already on Google

## Works With Your WordPress Website

FoundHint works alongside Gutenberg, the Classic Editor, Yoast SEO, Rank Math, All in One SEO, SEOPress, WooCommerce and common WordPress themes. No need to replace your existing SEO workflow.

## Local SEO for Every Local Business

Restaurants, cafes and hotels; plumbers, electricians, HVAC and other service area businesses; dentists, doctors and clinics; lawyers, accountants and real estate agents; salons, spas and gyms; auto repair shops and dealerships; retail stores; and agencies managing many client locations. Pick the right Google category, list your services, and your Google Business Profile follows from the same data.

== External services ==

FoundHint contacts these services only from admin screens, never on visitor-facing pages.

= Google Business Profile APIs (Google LLC) =

Reads and updates the profiles your Google account manages.

* Sent: your access token, the profile ID and, when you choose, business details, photos, posts and review replies.
* When: when you connect, import, refresh, send updates, publish a post or reply to a review, when you open the Business Profile screen (to read the current listing), and when you search for a business category (Google's category list, cached for a day).
* Dashboard activity: when you open the FoundHint dashboard, or press Refresh there, your profile's daily views, calls, direction requests and website clicks for the last 18 months are read from the Business Profile Performance API (businessprofileperformance.googleapis.com). Sent: your access token, the profile ID and the date range. The answer is kept for 12 hours and is not stored permanently. The dashboard's top search terms (the words people searched before your profile was shown) are read from the same API for whole months; each answer is kept for a day.
* Review and profile photos shown on the Business Profile, Reviews and Posts screens are loaded from Google's servers (googleusercontent.com).
* [Terms](https://policies.google.com/terms) | [Privacy](https://policies.google.com/privacy)

= Google Sign-In (Google LLC) =

Signs you in to Google and keeps that sign-in working: accounts.google.com, oauth2.googleapis.com and openidconnect.googleapis.com.

* Sent: the sign-in request, the one-time code Google returns, and later your refresh or access token. When you use your own Google client, also its client ID and secret.
* When: when you connect, when an access token is renewed, when the connected account's email address is read, and when you disconnect (the token is revoked).
* [Terms](https://policies.google.com/terms) | [Privacy](https://policies.google.com/privacy)

= FoundHint Connect (foundhint.com) =

Handles Google sign-in, so you don't need your own Google Cloud project.

* Sent at sign-in: your site address, the return address, a session ID, a one-time handoff code and a secret that proves this site started the sign-in (only its hash is sent first). The service exchanges Google's code and returns your Google access and refresh tokens to your site once.
* Sent on renewal: your refresh token, to get a new access token. Tokens are not stored by the service. Business data is never sent.
* When: at sign-in, and about hourly while you use the Google screens.
* To skip it, add your own Google client under **Google → Advanced**.
* [Terms](https://foundhint.com/terms-and-conditions/) | [Privacy](https://foundhint.com/privacy-policy/)

= Google Maps Embed (Google LLC) =

Shows your location on a map, with no API key.

* Sent: your IP address and the location's coordinates, or its name and address.
* When: when you open the Address tab of the Business Profile screen.
* [Terms](https://www.google.com/help/terms_maps/) | [Privacy](https://policies.google.com/privacy)

== Bundled resources ==

`assets/build/` is built from the source in `src/admin/` with `npm install --legacy-peer-deps && npm run build`. It bundles two GPL-compatible resources:

* [DM Sans Variable](https://github.com/googlefonts/dm-fonts) webfont, SIL Open Font License 1.1
* [Simple Icons](https://github.com/simple-icons/simple-icons) social logos, CC0 1.0

No scripts, styles or fonts are loaded from remote hosts; the only remote content is listed under External services.

== Installation ==

1. Install and activate the plugin, from **Plugins → Add New** or by uploading the zip.
2. Open **FoundHint** in the admin menu and press **Get Started**.
3. Press **Continue with Google** and approve access with the Google account that manages your Business Profile.
4. Choose your listing and import your details. Review them on the **Business** screen.
5. Run your first **SEO audit** to see what needs fixing.

== Frequently Asked Questions ==

= Do I need a Google account? =

No. Your business details, locations, opening hours, services and the audit all work without one. You enter the details yourself on the Business screen or in the guided setup. A Google account is only needed for the features that work with Google: importing from and publishing to your Google Business Profile, its photos and posts, and Google reviews. You connect it with FoundHint Connect or with your own Google Cloud client.

= Is FoundHint a free WordPress local SEO plugin? =

Yes. Multiple locations, the audit, Google Business Profile sync and review replies are free.

= Do I need a Google Cloud project, API key or client secret? =

No. That is the point of the sign-in service described under External services. Press *Continue with Google* and you are done. If you prefer your own Google project, the Advanced section on the Google screen accepts one.

= Does my business data go through your servers? =

No. The sign-in passes through FoundHint Connect; your business data never does. Once your site holds a token, it reads Google directly.

= Where are my Google tokens stored? =

In your own site's database, encrypted with a key derived from your WordPress salts. They are never written to logs or shown on screen. Disconnecting removes them and asks Google to revoke them.

= What happens if I disconnect and connect again? =

Your locations stay as they are. Each location remembers its own Google listing, so connecting the same account again links them back instead of importing them a second time.

= Can I have more than one location? =

Yes, free. Each Google listing keeps its own location, with its own address, phone numbers, opening hours, services, photos and reviews.

= What happens to my data if I delete the plugin? =

Nothing is removed unless you ask for it. Turn on *Delete data on uninstall* in Settings first if you want a clean removal. Google credentials are always removed, because a leftover token is a live grant to your account.

= Will FoundHint help me rank in the Google map pack? =

It helps with the parts you control: complete and consistent business details, a matching Google Business Profile, and replies to your reviews. No plugin can guarantee rankings, which also depend on distance, competition and your reviews.

= Does it work for service area businesses? =

Yes. Each location can list the places you serve beyond your address, and that service area can be sent to your Google Business Profile.

= Can I publish Google Business Profile posts from WordPress? =

Yes. Create Update, Event and Offer posts for each location, preview them, and publish, edit or delete them without opening Google.

= Can I reply to Google reviews from WordPress? =

Yes. Read, filter and search your reviews for each location, then post, edit or delete your reply without opening Google.

= Does it work with WooCommerce? =

Yes. FoundHint runs alongside WooCommerce, so stores with physical locations can manage their local SEO from the same dashboard.

= Is there a premium version? =

Yes. FoundHint Premium is a separate add-on, sold on [foundhint.com](https://foundhint.com/pricing/). Everything in this plugin works fully without it.

= Will FoundHint slow down my website? =

No. Google is never contacted on visitor-facing pages, and no scripts or stylesheets are loaded from remote hosts.

== Screenshots ==

1. The dashboard: customer activity, profile completeness, reviews, top search terms and your to-do list.
2. Business details, entered once and used everywhere.
3. Connecting Google Business Profile with a single button.
4. Importing from Google: every field side by side, nothing saved until you choose.
5. The audit: plain findings, most urgent first.
6. Reviews for each location, with replies posted from WordPress.
7. Google Business Profile posts with a live Google preview.

== Changelog ==

= 1.2.11 =
* Changed: A refreshed, consistent design across FoundHint: the sidebar, Business Profile, Google, SEO audit, Reviews, Posts, Schema, Settings and the guided setup now share the same title bars, cards, form fields, buttons and dialogs.
* Improvement: Loading placeholders and clearer error messages, with a way to try again, on more screens.

= 1.2.10 =
* Changed: A refreshed dashboard. A new title bar, like Business Profile's, shows when the figures were last updated, your Google connection status, Refresh and Quick Post. The customer activity, profile completeness, reviews, search terms and to-do cards have a cleaner layout.
* Changed: Button labels are capitalized throughout FoundHint, for example "Quick Post" and "Save Settings".
* Fix: Spacing between sections on the Settings and Google screens.
* Compatibility: Tested with WordPress 7.2.1, no issue found.

= 1.2.9 =
* Changed: Schema markup (JSON-LD) is now part of FoundHint Premium. FoundHint no longer prints schema on your site. With FoundHint Premium 1.0.3 or newer it prints it, and your existing schema settings and edits are copied into it once, so nothing has to be set up again.
* Changed: The SEO audit no longer has schema checks. Your score is worked out from the other checks.
* New: Licence in the sidebar, under Settings. Without FoundHint Premium it shows what Premium adds and where to get it; with Premium active it opens your licence page in a new tab.
* New: The Schema screen, reply templates, auto-reply, post scheduling and blog sharing describe what FoundHint Premium adds, with a link. They work when FoundHint Premium is active.
* Developers: New filters for posts: fhint_post_statuses, fhint_post_list_args, fhint_post_presented, fhint_post_needs_ready and fhint_post_refused.
* Compatibility: Tested with WordPress 7.2, the latest version, no issue found.

= 1.2.8 =
* New: Customer activity on the dashboard: profile views, calls, direction requests and website clicks from your Google Business Profile, for 7 days up to 18 months or your own dates, compared with the period before.
* New: Activity trend chart, with the figures as a table and a CSV export.
* New: Top search terms, the words people typed on Google before they found your profile.
* New: Profile completeness, a score and a checklist of what is missing, each with a Fix link.
* New: Reviews on the dashboard: your rating, reviews per month and the latest reviews, with Reply.
* New: To-do list built from your profile, reviews and posts. Snooze or dismiss any task.
* Changed: The dashboard has a new layout. Your health score is now on the SEO audit screen.
* Improvement: FoundHint screens fit phones and small tablets.
* Compatibility: Tested with WordPress 7.2, no issue found.

= 1.2.7 =
* Changed: Your business details, locations, services and photos can be viewed, edited and saved without connecting Google. Google is needed only for actions that send to or read from Google, such as publishing, refreshing from Google and posts.
* Changed: A new site can enter its details by hand in the guided setup instead of connecting Google first.
* Security: The Google sign-in return verifies a WordPress nonce on both sign-in routes before reading anything else. An unverified return is refused and changes nothing, not even the screen's notice or the activity log.

= 1.2.6 =
* Security: A FoundHint Connect sign-in error is accepted only when it names the session of the sign-in this site started. Anything else shows a "could not be verified" message and leaves your sign-in in progress.
* Security: The Google sign-in return no longer writes to the activity log before it is verified.
* Changed: The link to the separate add-on on the Plugins screen is now a plain link.

= 1.2.5 =
* Security: The Google sign-in return now checks your permission first, then verifies the sign-in before reading anything else from the redirect. With your own Google client the sign-in carries a WordPress nonce; with FoundHint Connect the session and user must match the sign-in this site started.
* Security: Your own Google client secret is now stored encrypted, like your Google tokens.
* Security: A sign-in return that does not match the attempt in progress no longer cancels it, and nothing is logged for visitors who are not logged in.
* Security: All database queries with values use prepared statements, including pruning old audits.
* Security: The reviews CSV export guards against more spreadsheet formula tricks.
* Changed: Removed the features that belong to the separate FoundHint Premium add-on, and the screens that promoted them. Everything in this plugin works fully on its own.
* Changed: The Schema screen shows the full markup your site publishes, why anything is not published, and who publishes it.
* Changed: Business categories are searched in Google's own category list, in your site's language, instead of a bundled copy.
* Changed: The comment around the schema in your page source no longer includes a link or the plugin version.
* Changed: Removed the "coming soon" banners from the dashboard and the audit.
* Fix: Deactivating the plugin now also stops the daily audit.
* Fix: Uninstalling always removes scheduled tasks and temporary data. With "Delete data on uninstall" turned on, the remaining options and tables from earlier versions are removed too.
* Improvement: The readme now lists every external service the plugin contacts, what is sent and when.

= 1.2.4 =
* Requirement: WordPress 6.6 or later.
* Improvement: The admin screens now use the React and translation libraries that come with WordPress instead of bundled copies.
* Improvement: The plugin's styles no longer change the look of the WordPress admin menu and toolbar on the FoundHint screen.
* Improvement: Shorter plugin description.
* Fix: Activation could fail to create the Google reference, services and location attributes tables on older MySQL setups, where an index may be at most 767 bytes.
* Fix: Removed the unused schema_page_index table. It is dropped automatically on update.

= 1.2.3 =
* Improvement: {{business_keyword}} now fills in your business category, and {{location_city}} uses the city from Google when a location has none.
* Improvement: Reply placeholders work with spaces or capitals, names typed in lower case get a capital letter, and a long quoted review is shortened to fit Google's limit.
* Fix: On a location with more than 1,000 reviews, reading reviews no longer marks the older ones as removed.

= 1.2.2 =
* New: "Choose photo" on a post opens the WordPress Media Library on the Posts screen. Dropping a file still uploads it.
* Improvement: The newest post is now always at the top of the posts list.
* Removed: The "Turn reviews into posts" card, the "Schedule with a CSV file" button and the "Customer photos" picker on the Posts screen.

= 1.2.1 =
* New: Choose your logo, cover photo and gallery photos from the WordPress Media Library on the Business Profile's Photos tab. Dropping files on a photo still uploads them.
* New: A failed post explains why it is not on Google, with Retry for a post Google did not take.
* New: Link fields on posts can fill in your website address in one click.
* Improvement: Redesigned Posts screen, with its actions in the header and your latest 5-star reviews ready to turn into thank-you posts.
* Improvement: Redesigned Reviews screen.
* Fix: Removing a photo that has not been sent to Google no longer deletes an image you picked from your Media Library.

= 1.2.0 =
* New: The JSON-LD in your page source is wrapped in FoundHint comments, so you can see which plugin printed it.
* New: The Schema screen follows the location chosen in the top bar.

= 1.1.1 =
* Improvement: Updated readme with posts, links and FAQ details.

= 1.1.0 =
* New: Posts screen to publish Google Business Profile posts for each location.
* New: Update, Event and Offer posts, with buttons, photos and a live Google preview.
* New: Drafts, editing and deleting live posts, and syncing posts already on Google.
* New: Turn a 5-star review into a thank-you post in one click.
* New: Filter posts by type, status, time and source, with a History view.
* Improvement: On local or staging sites, post photos are added to your Google profile first so the post can use them.
* Fix: A post with a just-uploaded photo no longer fails with "Internal error encountered".

= 1.0.0 =
* New: Redesigned Reviews screen, with Sync reviews and the location switcher in the top bar.
* New: Filter reviews by star rating, reply status and review status, and search by reviewer name or words.
* New: Pagination with 5, 10, 25, 50 or 100 reviews per page.
* New: Customer photos attached to a review are shown on the review, and open full size in a viewer.
* New: Reviewer profile photos, with initials when there is no photo.
* New: "Edited" and "Removed by reviewer" review statuses. A removed review stays readable, is no longer counted in your rating, and cannot be replied to.
* New: Reply dialog with the review quoted, a built-in reply for each star rating, and a character limit counter. Edit or delete your reply from the review.
* New: Export reviews to CSV: every filtered review, or only the ones you select.
* Improvement: Clearer checkboxes, dialog borders and form fields on the Reviews screen.
* Fix: Disconnecting and reconnecting the same Google account no longer creates duplicate locations.

= 0.1.0 =
* First release.
* Business information, categories, locations, opening hours with special hours, services, service area, photos, and social and booking links.
* LocalBusiness JSON-LD schema for every location, with schema ownership alongside other SEO plugins.
* Local SEO audit with a health score, issues by severity and one-click fixes.
* Google Business Profile connection, guided import, data comparison, refresh and publish.
* Google reviews for each location, with replies.

== Upgrade Notice ==

= 1.2.11 =
A refreshed, consistent design across every FoundHint screen.

= 1.2.10 =
A refreshed dashboard, capitalized button labels and a spacing fix on the Settings and Google screens.

= 1.2.9 =
Schema markup moves to FoundHint Premium: FoundHint no longer prints it. Install FoundHint Premium 1.0.3 or newer to keep it; your settings are copied over. Tested with WordPress 7.2.

= 1.2.8 =
A new dashboard: customer activity, top search terms, profile completeness, reviews and a to-do list. Tested with WordPress 7.2.

= 1.2.7 =
Edit your business details without connecting Google, and stricter verification of the Google sign-in return.

= 1.2.6 =
Tighter checks on the Google sign-in return.

= 1.2.5 =
Security hardening for Google sign-in and stored credentials. Features of the separate Premium add-on are no longer part of this plugin.

= 1.2.4 =
Fixes activation on older MySQL setups and uses WordPress's own React. Requires WordPress 6.6.

= 1.2.3 =
Reply placeholder improvements and a fix for locations with more than 1,000 reviews.

= 1.2.2 =
Choosing post photos from the Media Library.

= 1.2.1 =
Pick your Business Profile photos from the Media Library, redesigned Posts and Reviews screens, and a fix that keeps your Media Library images safe when a waiting photo is removed.

= 1.2.0 =
FoundHint comments around the schema in your page source.

= 1.1.0 =
New Posts screen: publish Update, Event and Offer posts to your Google Business Profile from WordPress.

= 1.0.0 =
First stable release: a redesigned Reviews screen with filters, search, pagination, customer photos and CSV export, and a fix for duplicate locations after reconnecting Google.

= 0.1.0 =
First release.