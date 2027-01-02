# Changelog

All notable changes to Status Page are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Each release's section becomes its GitHub Release notes, so write entries for someone reading the board, not the diff. [CONTRIBUTING.md](CONTRIBUTING.md#releases) describes how to cut a release.

## [Unreleased]

### Fixed

- The board waits for a scrolling page to settle before applying a background update, even when Safari delays scroll events.
- Search keeps focus on iPhone Safari when filtering moves the page from the floating bar to the main search field.

### Security

- Every response now sends `Cross-Origin-Embedder-Policy: require-corp`, so the page loads nothing from another origin that has not agreed to it.

## [0.9.0] - 2026-12-22

### Fixed

- Restore GitHub's changelog release line by reading its new official feed directly.

### Security

- The schema library `zod` is updated from 4.6.5 to 4.6.7 for a published HIGH advisory (CVE-2023-54404). It comes in through TanStack Start's router tooling, which is a production dependency, so it also ships in the Docker image's `node_modules`; rebuild the image to pick up the fix.
- The YAML library `js-yaml` is updated from 4.3.2 to 4.3.3 for a published HIGH advisory (CVE-2026-162278). It comes in through TanStack Start's build tooling and also ships in the Docker image's `node_modules`; rebuild the image to pick up the fix.

### Added

- The production board publishes a sitemap for its homepage.
- `/metrics` gives how long ago each source was read (`statusbar_service_check_age_seconds`), so a source answered from an older reading shows up in a scrape.
- Self-hosters can set `PUBLIC_ORIGIN` to the board's public address, so the feed's links no longer follow whatever Host header a client sends.

### Changed

- The homepage title and summary describe the services and official status updates the board covers.
- The board opens at once whenever a recent reading exists, even after a quiet spell: it shows the last snapshot and fetches a new one behind it, and on Cloudflare the servers of one data center share the newest snapshot, so far fewer visits wait on the slowest vendor.
- Release lines and RouterOS changelog notes appear as soon as they are read, instead of one refresh later.
- A partial outage now reads Degraded on the Grok and Azure cards, as it already did on every Statuspage-based card.
- Slow-moving sources (RouterOS channels, Apple, Windows and Android releases, product catalogues) are read on their own cadence, so each check asks the vendors less.
- The Node server and the Docker image collect the first board as soon as they start, so the first visitor no longer waits for the vendors.

### Fixed

- The Cloudflare card puts products named by an active incident ahead of regional data centers and links a matching incident summary to the vendor report.
- A source that times out or drops a connection once keeps its last reading for a few minutes instead of turning No data; a source that keeps failing is asked less often and still says it could not be checked.
- A slow vendor no longer makes healthy sources time out while they wait their turn for a connection.
- The Grok card no longer shows "Nothing reported" for an ongoing incident whose date it cannot read, and it reads health from the incident's own Severity and Status lines.
- Spotify, ChatGPT, Claude, Epic Games and Fortnite no longer list the vendor's "Visit …" link as a working component.
- A vendor payload with an empty entry costs only that row, not the whole card. The Apple OS card shows the newest release of each family.
- A release line no longer disappears for a while when a refresh of its feed fails.
- A stalled connection no longer leaves the board saying "Checking…" forever or the Refresh button busy.
- Typing in the search box no longer redraws every card on each key.
- POST and other non-GET requests to the board's addresses answer 405, and the public API answers browser preflight requests.
- The JSON API, the feed, the metrics and the badges send an ETag and answer 304 when nothing changed.
- Static files on Cloudflare carry the same security headers as pages.
- `/readyz` no longer answers "stale" after a quiet spell while a new board is on its way: it waits for that board.

## [0.8.1] - 2026-10-21

### Security

- The build and development tooling (Wrangler, the Cloudflare Vite plugin and the Workers types) is updated, which moves its image library `sharp` to 0.35.5 for the published security advisory GHSA-wq5f-xc86-pv6w. The running board, the Worker and the Docker image do not use that library, so nothing changes on the board.

## [0.8.0] - 2026-10-21

### Added

- A card for **Twitch** (under Platforms), read from Twitch's own status page (status.twitch.com) with its components, active incidents and maintenance.
- A card for **Cloudflare** (under Cloud), read from Cloudflare's own status page (cloudflarestatus.com) with its products and data centers, active incidents and maintenance. The card follows Cloudflare's overall status: a data center that is re-routed or in maintenance is listed first on the card but does not change its state on its own. The board now has twenty-two services.

### Fixed

- A Statuspage-based card whose status page answers with a summary that has no health indicator now reads **Unknown** (No data) instead of Operational.

## [0.7.2] - 2026-10-11

### Fixed

- On a phone, scrolling back up brings the floating bar back with the search field in it, not the issue summary, also on an iPhone whose toolbar resizes the page as you scroll.

## [0.7.1] - 2026-10-10

### Changed

- **Node 22.23.2 for self-hosters.** The Docker image now runs on Node 22.23.2 (it was 22.22.2), and the server's runtime dependencies (TanStack Start and Router) are updated. Nothing changes on the board.

## [0.7.0] - 2026-10-08

### Added

- **Day or night, your choice.** A sun-and-moon switch next to Notifications and Refresh (and in the floating bar, from 640px wide) turns the board to warm paper or true black. Until you press it, your own clock decides, night from 20:00 to 06:00, checked every minute and when you return to the tab; once you press it your choice stays in this browser and reaches your other tabs. The board is set before it first paints, so there is no flash of the other one, and the browser's toolbar colour follows it. With scripts off the board still follows your system's light or dark setting.
- **Self-hosting with Docker.** Each release now publishes a signed `ghcr.io/greenblacked/status-page` image for amd64 and arm64, with provenance and an SBOM. It needs no keys, no database and no volume, runs as a non-root user on a read-only root, has a health check, and stops cleanly on `SIGTERM`. The README has a `docker run` line and a six-line Compose file. Behind it is a small production server for any Node host too (`pnpm start`, with `PORT`, `HOST`, `TRUST_PROXY` and `HSTS`): it caches `/assets/*` for a year, compresses text (a `HEAD` reports the same encoding as the matching `GET`), sends the security headers on every response (HSTS without `includeSubDomains` unless you ask for it) and logs to stdout.
- A short note on each **MikroTik RouterOS** and **Windows 11** release, on a line under its row's versions and in its **Details**. RouterOS shows how many changes its own changelog lists and which areas they touch, such as "23 changes: bgp, wifi, container +9 more · 2 important", with the lines MikroTik marks important first in Details; Windows shows what kind of update the version's latest build is (Security update, Optional preview or Out-of-band fix), with its KB article, linked when Microsoft's table links it. A release whose changelog or update type cannot be read, or whose newest changelog section may have been cut off, has no note.

### Changed

- The **Quiet** background's paper has a very faint, still grain by day, so the page feels like paper and not a flat fill. It moves the colour by three levels of 255 at the most, keeps every text colour at 4.5:1 or better, and is switched off under Increase Contrast, forced colours, Reduce glass and in print. Glass and Full are unchanged.
- On a phone the floating bar gets out of your way: it slides off the top of the screen while you scroll down and comes back when you scroll up a little (more than 8px), the way the AI catalogue's header does. It stays while you use its search field or have a search written in it, a jump the page makes itself (to a card, after a refresh) does not move it, and under Reduce Motion it appears and goes without sliding. It comes back showing the verdict between its icons, and a scroll up of more than 24px puts the search field in the verdict's place, as it did before. A tablet's or a desktop's bar is as before, and so is a phone held on its side (wider than 640px). On a phone it now looks like the AI catalogue's header: full width from the very top of the screen (the notch's strip included), square corners, a 1px hairline under it, no shadow, and the page's own background at 90% over a 12px blur on Quiet, Glass and Full, day and night (solid and unblurred under Increase Contrast, Reduce Transparency and forced colours); it slides off the screen by its own height in 200ms (not at all under Reduce Motion). A tablet's, a desktop's and a phone held on its side keep the floating pill.
- The Content-Security-Policy no longer allows inline scripts in general. `script-src` was `'self' 'unsafe-inline'`; it is now `'nonce-<random>' 'strict-dynamic' 'self'`, with a fresh random nonce made for every response, on Cloudflare and on Node alike. The scripts the framework writes to hydrate the page, and the board's own small boot scripts (the stored appearance, the alerts check and the recent-changes reserve), carry that nonce; a script an attacker might inject has none and is blocked. This removes the main thing that held back the site's Mozilla Observatory grade. `style-src` keeps `'unsafe-inline'` (React's `style` attributes cannot carry a nonce, and a style cannot run code). Static files and API responses keep their headers.
- On the Glass and Full backgrounds in dark mode, the quietest grey text (the times, counts and "since" lines, on the panels and everywhere else the page shows it) is a little lighter, so it keeps the 4.5:1 contrast it needs against the glass wherever the page is scrolled to, and under the card light and Tilt lighting. Light mode, the Quiet background and Increase Contrast are unchanged.
- The light that wanders across the cards now runs in **Glass** as well as **Full**, and on phones and tablets as well as on a screen with a mouse or trackpad, with or without **Tilt lighting**. It is the same slow, random drift (each card its own path, speed and starting point), quiet and soft, and it stays off in Quiet and under Reduce Motion, Reduce glass, Increase Contrast and forced colours. While Tilt lighting is on and following the device it takes the cards' light over, and the wander comes back when it is switched off or declined, or when the device sends no motion readings. It moves in tiny steps about twice a second, all the cards together, rather than gliding: a glide made the browser redraw every frosted panel's blur on every frame, which cost a phone about a third of its frame rate, and a step is only a few pixels of a soft gradient (a change of at most a few levels of colour). When the light is paused (the page hidden, Tilt lighting taking over, or a setting hiding it) it fades out and comes back at its right place, not where it stopped. With the CPU slowed four times, the browser now draws 6 to 9 frames in three seconds with the light on, against 3 with it off, where the glide drew 70 to 170.
- The footer's disclaimer reads more formally: the board is an independent project, not affiliated with or endorsed by the vendors, and reads their official public status pages and feeds.

### Fixed

- On a phone on the Glass and Full backgrounds the floating bar showed only its icons: the verdict ("3 down · 5 degraded") between them was 0px wide. It now has the room between the glyph and the buttons, takes a second line when a verdict is too wide for one ("Nothing needs a look" or "10 degraded · 5 more" on a 320px screen when the page is drawn without its own font, as on a first visit), and ends in an ellipsis only if it does not fit two.
- On a phone the cards and text of the page showed through a strip above the floating bar. The bar now covers the screen from its top edge.
- The server now keeps one board cache. The page (its first load, the scheduled refresh and **Refresh**) and the server routes (the JSON API, the feed, `/metrics`, `/readyz` and the badges) kept separate copies of the board cache, so a freshly started server could check every vendor twice and a refresh could wait for a sweep that was already cached. They all read one board now, and the build fails if a second cache appears.
- The board no longer jumps under your finger while you scroll. Every two minutes the page adds a row to **Recent changes** and clears the "Changed" tags, which pushed the card you were reading up or down by up to a hundred pixels in one frame. That update now waits until you lift your finger and the page has stopped moving (about a fifth of a second), then lands in one step with the page scrolled by the same distance, so the card stays where it was. Pressing Refresh still shows its result at once. On a first visit **Recent changes** also keeps the room its first row needs, so the board no longer drops by ten pixels a moment after the page opens.
- The card you are reading no longer jumps when the board updates, on iPhone, iPad and a tablet-width window. The update that adds a row to **Recent changes** moved the card by one row on Safari, and by a whole row on Chrome at tablet width, where the page scrolled by what it thought the browser had left undone. The page no longer guesses what the browser's own scroll anchoring did. It looks at where the card is after every update and scrolls by exactly what is left, so a browser that keeps your place by itself is not scrolled twice, and one that does not is. If the very thing you were looking at is replaced by the update, the card around it is held instead. The page also holds the card your finger was on when a mouse pointer was left elsewhere on the screen (an iPad with a trackpad, or a click on Refresh a moment before), instead of the thing under that pointer; whichever of the finger and the mouse acted last decides, and a mouse that only seems to act (some browsers report the pointer again after a scroll though it has not moved) does not count. A finger resting in the space between two cards holds the next card, where it used to hold nothing and let the card drop by a row; in the space just above **Recent changes**, which has no card of its own to hold, nothing is held, as before, rather than the section after it.
- Scrolling is lighter. The whole board used to be drawn again every second, to move the seconds of the countdown, and on a phone that was a long task (about 14 ms, and 70 ms on a slow one) per second that could stall a scroll. Now only the countdown, the floating bar's text and the period dial tick each second; the cards are drawn again once a minute. The floating bar's countdown, which a phone only gives to screen readers, moves every ten seconds there, and no live region announces it.
- On a phone or a tablet the floating bar no longer flashes or slips by a frame as it appears and leaves during a scroll. It used to drop its frosted blur when it hid and build it again when it came back, in the middle of the scroll that moved it. Below 1024px it now keeps the blur and fades out by opacity alone; hidden, it still takes no tap, no focus and no screen reader, and it is promoted to its own layer for good.
- Tilt lighting moves more smoothly on slower phones. The light used to repaint the glass and restyle most of the board about thirty times a second while you tilted, which made a phone lag. Now the glow is drawn once and only slid across the panel, so moving it no longer repaints anything and the browser's style work all but disappears (on a CPU slowed four times it falls by about a factor of ten, and over a hundred repaints in three seconds become a handful). The slide still has a cost: the browser has to commit the moved layers every frame, so the page still does noticeably more work than with the light off (on that slowed CPU, two to four times the main-thread time), and the glow follows your hand on every frame the phone can keep up with, and backs off if frames start to drop. Nothing is written to the page while no panel is on screen, and the light stays off under Increase Contrast and forced colours, where it would show nothing. In light mode the light looks the same when the phone is held still and close to it while it moves, apart from a slightly fainter shade on the far side of it; in dark mode the glint is much fainter than it was (about a fifth of its strength), because at its old strength it cut the quietest grey text below the 4.5:1 contrast that text needs under the middle of the light. The floating bar and the settings dialog keep a still sheen instead of one that turns with the tilt.
- The headline and the sentence under it no longer jump when the web font arrives, on a phone, a tablet or a desktop that has no Apple system font. Inter is now loaded with `font-display: optional`: a page view that does not have Inter ready in time stays in the system font (Arial, Liberation Sans or Roboto, sized to Inter's letter heights and close to its widths) and nothing is swapped in later, so no line re-wraps and the service links in the headline stay put. In Chromium (Android, Windows, Linux) a font that was not preloaded is used only if it is ready when the page starts to render, so a first visit is normally in the system font and a later one in Inter. The fonts moved from `/fonts/` to content-hashed names under `/assets/`. On Cloudflare, `public/_headers` caches them for a year, so a returning visitor's copy is used without asking the server (Cloudflare's default would make the browser revalidate it, and a revalidated font is always too late); most return visits there draw in Inter from the first paint, a few lose the race to the disk cache. A Node host should serve `/assets/*` with `Cache-Control: public, max-age=31536000, immutable` (see the README); without it a return visit stays in the system font. The handwritten "all quiet" follows the same rule.
- On a wide screen the filter row (the categories with Issues only and Starred) stays on one line in Inter and in the system font alike, so the toggles no longer drop below the categories and push the board down; the categories are a little narrower to make room.
- On a phone or an iPad held upright, typing a letter into the search field in the floating bar no longer drops the field out from under your fingers (which closed the keyboard and stopped the search): the page moving as the results shorten the board is no longer taken for you scrolling, so you keep typing, and the search carries on in the field at the top of the page if the board has moved it clear of the bar, and in the bar's own field until then.

## [0.6.0] - 2026-10-03

### Added

- A quiet **release line** under the health line of the cards whose vendors publish an official release or changelog feed: **AWS** (What's New), **Google Cloud** (release notes), **Microsoft Azure** (Azure Updates), **GitHub** (Changelog), **GitLab** (the newest version, such as "GitLab 18.4 · Sep 18") and **CS2 Europe** (the latest update post on Steam). **Details** opens the vendor's recent entries with a few notes and a link to the vendor's own post. It never changes a card's health or anything derived from it, and a feed that cannot be read just leaves the line out. Each feed is read at most every 30 minutes, after the health checks have finished so it can never slow one, and the board never waits for one.
- The **source-health** check also probes each release feed and reports it apart ("GitLab releases"). A failing feed gets its own issue after two failing runs in a row, like any other source.
- Cards for **Microsoft Azure** (under Cloud), and **GitHub**, **GitLab** and **Atlassian Confluence** (under Platforms), each read from the vendor's own status page or feed (GitLab's page runs on Status.io, so it is read from there). The board now has twenty services.
- An **Android releases** card under Releases. I read Google's Android releases page and list the four newest versions (today Android 17, 16, 15 and 14), newest first. When Google adds the next one, it appears on its own, and a browser that already had the board sees "Android 18 released" in **Recent changes** (and gets an alert if alerts are on). The page gives no release dates, so the card never says "New release" (a first-time visitor sees only the list), and the quarterly platform releases are not listed because the page links only their betas. Google publishes no feed for this, so it is the second source read as HTML.
- A **Details** pop-up on every Releases card, opened from the row or its button: each channel, OS or version it tracks with its version, build, release day and "New release" flag, a link to the vendor's notes, and for RouterOS the first lines of each version's changelog.
- A **Windows 11** card under Releases. I read the versions table on Microsoft's release health page and show the four newest versions with their latest build, and "New release" when a new version became available in the last 14 days. When Microsoft adds the next version, it appears on its own. Microsoft publishes no feed for this, so it is one of two sources read as HTML.
- A new look, quieter and more like a page than a dashboard. The top of the board is one sentence that says what needs a look, with the services it names linked to their cards, a pen line under the count and a loop around anything down; when every service is up it says "Everything is up." and writes "all quiet" by hand. Below it, what needs a look is a card each, what could not be read has its own short list, and everything healthy is a compact row in a list per category.
- **Background** in **Settings**: **Quiet** (the default) is flat paper, **Glass** brings back the frosted panels over a still glow, and **Full** adds the slow drift, the lenses, a light that wanders across the cards and the small period dial beside the live line. Reduce glass still turns any of them solid.
- Times show in your own time zone once the page has loaded (UTC before that, and in the tooltip).
- The live line under the headline reads "Checked 12:04 CET · next in 1:52", and says "Stale" when a check has been missed for too long.
- Small glass bubbles on the **Full** background that bend the glow: eleven on a wide screen, nine on a laptop or tablet and six on a phone or small tablet, at the screen's edges where no text runs, each with a thin bright rim, a glint and a faint rainbow edge, and with a mouse or trackpad each one drifts and breathes slowly on its own. They are not drawn on Quiet or Glass, they stay still on touch screens and with Reduce Motion, and they go with Reduce glass and Increase Contrast.
- The page footer says the board is not affiliated with the vendors it reads, links to the source on GitHub, the MIT License, the JSON and the Atom feed, and is signed "Made by [greenblacked](https://github.com/greenblacked)". It no longer explains how often the board is checked.
- A page for an address that is not on the board ("Nothing here.") and one for a page that broke ("Something broke on my side."), in place of the router's unbranded defaults.
- A link preview image, canonical address and a maskable app icon of their own.
- **Tilt lighting** switch in **Settings** for phones and tablets (iPhone, iPad, Android): the light on the glass follows how you tilt the device. It needs the Glass or Full background, is off by default, on iPhone and iPad asks for motion access, and pauses under Reduce glass and Reduce Motion.
- Search field and floating bar. The bar appears once the summary has scrolled clear, so it no longer floats over the live bar, and the field has its own clear button, a full-size touch target. In a wide window (1024px or wider, an iPad held sideways too) the field docks into the bar as the page scrolls, and docked it sits exactly in the bar's slot. On a phone or an iPad held upright (narrower than 1024px) the field scrolls away with the page like the rest of the board; scroll up a little and a copy of it appears in the bar, scroll down and it hides again. It stays while you are typing in it or have a search written in it, `/` brings it up, and under Reduce Motion it appears and goes without a fade. Turning an iPad between upright and sideways while you type moves what you were typing, with the cursor, to the field that is there.
- Every service whose official status page lists components now has the same dropdown on its row. "+N more" is now a "Show all N" button that opens the whole list and closes it again ("Show fewer"), keeping your place.
- A card for a service with a problem lists its affected components first, then a collapsible "Working components · N".

### Changed

- The headline says what is wrong instead of counting things that need a look: "Two services are down.", "One service is degraded.", or, when the states differ, "One is down, one is degraded." The line under it names the services state by state ("ChatGPT is down. Apple is degraded."), the floating bar reads "1 down · 1 degraded", and the JSON API, the feed and the board badge use the same words.
- The thin bar beside a card that changed in the latest check now shows how serious it is: red for an outage, amber for degraded, green for a recovery, and the maintenance tone for maintenance. A new release keeps the neutral bar; a release tracker whose source came back with the same versions gets the green one.
- The page footer no longer links the badges.
- The name at the top of the page reads Status Page and sits in the middle.
- Notifications and Refresh are icon buttons with a tooltip. The floating bar is the only see-through element on a Quiet page, and it now shows the verdict in short with when the board was last checked (on a phone, the verdict alone, until you scroll up and the search field appears). The settings button is called **Settings**.
- The site is called **Status**, and the words are plainer and in the first person. The headline says "Everything is up." when all is well; a source that could not be read is called **No data** and is not counted as a problem, so it no longer puts a number in the tab title or in **Issues only**. The line under the headline names one or two of them, linked ("I couldn't read Android."), and counts more than that ("I couldn't read three of them."). The Updates category is **Releases**. Notifications read "Grok is degraded", "Steam is back" and "New release: X". Ages read "3 min ago", and clock times keep their zone code on the same line.
- Unknown now ranks above Maintenance, and the order is one everywhere: Outage, Degraded, Unknown, Maintenance. Cards already put Degraded above Unknown (0.5.0); the overall health, `/api/status.json` `overall`, the badge and the history days now follow them, where they used to rank Unknown above Degraded, so a confirmed Degraded no longer reads as Unknown there. This replaces the order listed under 0.5.0.
- `/feed.xml` entry ids are now stable per service, health and incident, so a reworded incident is not posted again but an escalation, such as Degraded to Outage, is. Feed readers will show the current entries once more after this update. Services whose status is Unknown are no longer in the feed.
- An alert for a change to or from Unknown now waits for two updates in a row, so a single failed check no longer sends one.
- Google Cloud and Google Play SERVICE_INFORMATION items show as notices and no longer make a card Degraded.
- AWS uses the vendor's own severity and merges every region, so a single-region service disruption can now show as Outage.
- `/api/status.json` adds the `informational` and `upcomingMaintenance` fields.
- Starring and refresh move cards with a light glide instead of a page snapshot, so they respond at once on iPhone, iPad and Safari.
- The MikroTik RouterOS and Apple OS trackers no longer show an "Operational" badge, which a changelog has no state for. They show "New release" when something shipped in the last 14 days, and a tracker whose source cannot be read is listed with the other sources that could not be read, as No data.
- "Recent changes" now sits right after "Needs a look" (first on the board when nothing does) instead of at the foot of the board, and its space is held while saved checks load, so the page does not jump. The skip link is now "Skip to the board".
- The board now keeps up to 300 components per service (it used to keep 24), so Google Cloud's full product list is there. When a vendor lists more, a line links to the full list on its status page.
- AWS still lists only the services named by an active event, since its public feed has no full catalogue.
- Development, CI, deploys and releases use **pnpm**, installed by Corepack at the exact version and sha512 that `package.json` pins, instead of npm. The lockfile is `pnpm-lock.yaml` (the same package versions as before); run `corepack enable pnpm` and `pnpm install`, and use `pnpm run <script>` where the docs said `npm run`. The type check calls `tsc6`, the command TypeScript 6 ships.

### Fixed

- On a Releases card a date no longer breaks across two lines ("Sep" at the end of one, "28" at the start of the next, or "Oct" and "1 Details"). Each "version · date" stays whole, the line wraps between them, and **Details** stays with the last one.
- A Statuspage reply with no status (Spotify, ChatGPT, Claude, Epic, Fortnite, and the new GitHub and Confluence cards) now reads No data instead of Operational.
- Steam no longer shows Degraded when the store only refuses the board's check (403 or 429): the Store row reads Unknown, "Store refused the check", and the card follows what could be measured.
- A service with an active incident now shows that incident's state, even when the vendor still lists every component as working, so it is counted at the top of the page.
- Dates and times stay in English when the browser is set to another language; they still follow your time zone.
- Statuspage notices, partial outages and upcoming maintenance are shown as what they are. An upcoming maintenance reads "scheduled for" its time, and "was due" once that time has passed while the vendor still lists it as not started.
- Apple's upcoming events no longer change a service's health.
- The live bar keeps one height on a phone.
- Controls are at least 44pt on touch screens. The service links in the headline's second line have a tap area of that height too; on a touch screen the lines of that sentence are 44pt apart, so when it wraps, no link's tap area lies over another's.
- The layout works at 200% text size.
- The page has a footer landmark for screen readers.
- The spin and pulse, including the live dot while a check runs, stop under Reduce Motion.
- The Alerts button no longer flashes in on iPhone.
- Dark subtle text reaches 4.5:1 contrast.
- The short search placeholder is used where the long one would be clipped.
- The summary says "2 outages", not "2 outage".
- Grok and Apple OS read No data instead of a guess when their feed has more than 5000 items, and Grok and AWS no longer count an incident dated in the future (beyond a few minutes of clock skew) as current.
- Fixes for iPhone, iPad and Mac Safari: incident times now reach the browser only in ISO form, phone-number-like text is no longer turned into links, the Alerts button is hidden on iPhone and iPad where a page cannot show notifications, buttons no longer wait for a double-tap, the page stops scrolling behind an open dialog, and Android can shape the app icon to fit its launcher.
- Search field no longer zooms the page on iPhone.
- The "+N more" under a service counts every incident it has, not only the ones the board kept.
- In Safari the board no longer jumps when a check adds a line to Recent changes above what you are reading, and the floating bar on a phone gets out of the way as soon as the headline grows under it.
- A slow or unavailable MikroTik changelog no longer holds up the board. The RouterOS notes (the first note on the card and the first lines in **Details**) are read in the background after the health checks and the release feeds have finished, and shown on the next board; a changelog that cannot be read is left alone for five minutes, and changes no health result and not how long the board took.

### Security

- Text from a vendor is kept to sensible lengths, with "…" where it was cut: a name to 120 characters, a title to 300 and a summary or detail to 500.
- A source that sends the board to another site, or to another port, is no longer followed. Its card reads No data, with the host it was sent to.
- HSTS now covers subdomains.
- Each GitHub Release now carries its source archive signed with Sigstore, so you can check that the download is the tagged code.
- Vendor status feeds with malformed markup or large product lists no longer stall status checks.
- The advisories in the dependencies bundled inside the npm CLI that CI used to run (`http-cache-semantics` CVE-2026-93748, `brace-expansion`, `undici`, `ip-address`) no longer apply: pnpm 12 has none of them, so the scanner exceptions for them are gone and dependency review, trivy and OSV-Scanner accept no advisory at HIGH or above.
- Every CI and deploy install verifies the registry's signature of each locked package, and that the integrity the lockfile holds carries a valid registry signature. The deploy workflow restores no package cache. The Sigstore provenance check that `npm audit signatures` ran is not available in pnpm; installs fail instead when a version carries less publisher evidence than an earlier one (`trustPolicy: no-downgrade`).

## [0.5.0] - 2026-09-30

### Changed

- Every service now shows its full card, healthy or not, so Operational services list their components and link to the vendor's page just like one that needs attention. The one-line tiles are gone.
- Needs attention is ordered by urgency (Outage, Degraded, Maintenance, then Unknown, the most recently started incident first within a state), and the most urgent service leads it as a card marked **Most urgent** that spans the width on wide screens. It follows each new snapshot.
- Cloudflare Workers now collect status on request with an in-memory cache per isolate. Deployment needs only the Cloudflare account ID and API token.
- The app is named Status Page across the board, browser metadata, feeds, documentation and release titles.
- A new look built for Apple devices: glass panels over a slow, drifting aurora, with a live dot that sends out a gentle ripple while the board is live. All text stays readable at WCAG AA contrast even with the glass effect set aside. The layout fits around the notch, the rounded corners and the home indicator.
- A calmer look for the board: deep ink in dark, warm paper in light, and a faint drafting grid under the glass. Colour is kept for what needs it: every status badge shares one neutral fill with a small coloured dot.
- A dial beside the counts ticks through each two-minute check, one tick a second, in step with **Next update**. With Reduce Motion on it stands still and moves on every few seconds.
- The headline's pulse and a card that has just changed now glow warm amber, the one warm colour on the board, so what moved is easy to spot. Red still always means an outage.
- Each card shows a small number, 01 to 14, that stays with the service whatever the sort, filter or search.
- The **Settings and shortcuts** dialog rises into place as it opens, the compact bar slides in more smoothly, and buttons and stars settle with a light spring when you let go.
- The **Keyboard shortcuts** list is now **Settings and shortcuts**, and switched-off shortcuts in it are dimmed in a colour that stays readable instead of fading to half opacity.
- A Cloudflare deploy whose smoke test fails is now rolled back to the previous version automatically. The smoke test waits until the version just deployed is the one answering, so the version before it can neither pass nor fail the test in its place.
- The optional uptime strip is tidier: builds without `VITE_STATUS_HISTORY=1` no longer ship its code, a strip's worst day reads like "Sep 26", and the history build is now tested in CI. `docker compose` passes the flag through to the build.

### Removed

- Workers KV and its Cron Trigger; persistent 30-day uptime history is unavailable, so the optional card strips have no data. The history endpoint returns an empty compatibility response.

### Added

- Google Cloud, Android / Google Play, Steam, Grok and AWS cards now list components where a vendor publishes them: Google's product catalogue (`products.json`), Steam's connection managers (from the server objects `GetCMListForConnect` returns), the services named in current AWS events, with the newest event's region, and Grok's `[Service]` incident titles (xAI's component list is tried too, but it may not exist or may be blocked). Components are listed in the board's urgency order, and nothing is invented when a vendor publishes none.
- The production board lives at [status.szolotov.com](https://status.szolotov.com). Builds of `stage` are a Worker Preview named `stage` of the same Cloudflare Worker, at [stage.status.szolotov.com](https://stage.status.szolotov.com), and never receive production traffic. `dev` deploys nothing: the owner promotes work from `dev` to `stage` to `main`.
- An optional uptime strip on service cards, built only with `VITE_STATUS_HISTORY=1` and shown when `/api/history.json` has days; off by default, and empty until a history source exists.
- A **Single-key shortcuts** switch in **Settings and shortcuts** (`?`) turns off every shortcut but `Esc`, for speech input or anyone who presses them by accident. The search box stays a Tab away, the **Settings and shortcuts** button at the foot of the page, shown on every screen size, opens the list again, and the choice is kept in this browser.
- A **Reduce glass** switch in **Settings and shortcuts** turns the frosted panels solid and stops the background moving. Safari does not pass the system's Reduce Transparency setting to web pages, so this is the way to get it on an iPhone, iPad or Mac; browsers that do pass it on get the same result automatically. The choice is kept in this browser.
- A light appearance. The board now follows your system's light or dark setting and switches when it does.
- Scroll past the top of the board and a compact bar floats in with the live signal, the headline, **Alerts** and **Refresh**, so you never have to scroll back up to refresh.
- **Add to Home Screen** on an iPhone or iPad opens the board full screen under its own name and icon.
- With **Increase Contrast** on, panels turn nearly opaque with solid borders and secondary text gets darker (or lighter, on dark).
- A **Skip to services** link, the first stop when you press Tab, jumps past the header straight to the cards.
- Screen readers hear how many services a search or filter leaves, such as "3 of 14 services shown" or "0 of 14 services shown. No services match that filter.", when the headline changes, and when a refresh fails.
- A card with an incident shows when the vendor says it began and how long it has run, such as "since 14:05 UTC · 2h 10m". Maintenance that has not started yet shows when it is due instead, such as "scheduled for 22:00 UTC".
- The headline says when the snapshot on screen was taken, such as "as of 14:05 UTC".
- `/readyz` answers `503` when the board is more than ten minutes old or no source could be read, and `200` otherwise, with the snapshot's age and how many services are Unknown. Uptime monitors can watch it; `/healthz` stays the liveness probe.
- On the hosted Cloudflare deployment, every response names the Worker version that served it in an `X-Worker-Version` header.

### Fixed

- A production deploy that fails after uploading the Worker now says the new version is live and unchecked, so you know to look at it and roll back if needed.
- One AWS or Apple event with an unreadable timestamp no longer turns the whole card Unknown; that event just shows without a start time.
- The staging deployment no longer shows up in search results: it sends `X-Robots-Tag: noindex` and a `/robots.txt` that disallows crawling. Production, and any self-hosted build, now serves a `/robots.txt` that allows it.
- When no board can be produced at all, `/api/status.json`, `/feed.xml`, the badges and `/metrics` answer `503` with `Retry-After`, so feed readers, Shields.io and scrapers treat it as temporary instead of as a server error.
- On a device whose clock runs ahead of the server's, the page no longer throws away its server-rendered board and redraws it from scratch as it loads.
- **Next update** now counts down to the board's actual refetch. It used to reach 0:00 with nothing happening, because the board fetched on its own two-minute timer from whenever the page was opened.
- A service named under the headline now opens its card even when a search or filter hides it: the filters clear and the card comes into view with keyboard focus on it. It used to do nothing.
- The board no longer says **Live** over a snapshot that has stopped updating: after six minutes without a fresh one it shows **Stale** and how long ago the last one arrived. It times this by the device's own clock, so a clock that runs fast or slow does not set it off, and a snapshot already more than half an hour old when the page opens shows **Stale** at once.
- **Refresh** no longer greys out during every background check, which dropped keyboard focus back to the top of the page. It stays usable and says when a check is running.
- Buttons, links and the search box show their keyboard focus ring in Windows High Contrast and other forced-colours modes, where it used to disappear.
- When the browser blocks notifications, the bell stays reachable from the keyboard and tells screen readers why alerts are unavailable, instead of silently dropping out of the Tab order.

### Security

- Incident links from vendor feeds are used only when they are https addresses on that vendor's own status site; any other link, such as a plain `http:` or `javascript:` address or another site, is replaced by the vendor's status page on the card, in the API and in the feed.
- A vendor response larger than 4 MiB is refused as it streams in, and its card shows Unknown with the reason, so one broken or hostile source cannot exhaust the server's memory.
- Every page and API response now carries security headers: a Content-Security-Policy that allows only the board's own origin and forbids framing, HSTS, `nosniff`, a referrer policy and a permissions policy.

## [0.4.0] - 2026-09-26

### Added

- Prometheus metrics at `/metrics`: each service's state, incidents and source reachability, ready for Grafana dashboards and Alertmanager rules. `/healthz` answers liveness probes without touching the vendors.
- Star the services you care about: starred services sort first, and the **Starred** filter shows only them. Stars are kept in this browser.
- Keyboard shortcuts: `/` to search, `1`–`6` for the filters, `I` for Issues only, `S` for Starred, `R` to refresh and `Esc` to clear. Press `?` for the list.
- Search and filters are kept in the page address, so a filtered board can be bookmarked or pasted into a chat, such as `/?category=cloud&issues=true`.

## [0.3.0] - 2026-09-25

### Added

- A public JSON API at `/api/status.json`, with the board's overall health, headline and every service's status and incidents.
- An Atom feed at `/feed.xml` with one entry per service that needs attention. Subscribe Slack, Microsoft Teams, Discord or a feed reader to it for alerts without code.
- Shields.io status badges at `/api/badge/<service>`, and `/api/badge/board` for the whole board.
- Opt-in browser notifications: switch on the bell and the board tells you when a service changes while its tab is in the background.
- Every pull request merged with a `feat`, `fix` or breaking change is released on its own: CI picks the next version from the commit type, tags it and publishes a GitHub Release.

### Changed

- Livelier board: cards catch a soft light under the pointer, the summary counts roll to their new values, the headline dot pulses while something is wrong, a card that just changed flashes, and **Refresh** glides cards to their new places. All of it switches off when the system asks for reduced motion.

## [0.2.0] - 2026-09-25

### Changed

- The board opens with one line naming the worst problem, such as "Outage: Apple", with links to every service that needs attention.
- Services that need attention come first, worst first. Operational services are compact one-line tiles, and the release trackers have their own section.
- The filters show how many services each one matches, and the browser tab shows how many need attention.

### Fixed

- An incident's text no longer appears up to three times on one card, and a long component detail no longer pushes its status badge out of the card.
- A card with an incident links to that incident instead of the vendor's front page.
- A Statuspage service in maintenance names the maintenance on its card instead of showing a blank summary.
- Google Cloud and Google Play incident links point to the incident, not to a malformed address.

## [0.1.1] - 2026-09-25

### Fixed

- Grok incidents and Apple OS release names read as the vendor wrote them: codes such as `&amp;` in the RSS feeds are decoded, and an update that mentions something like "latency < 500ms" no longer loses the rest of its text.
- Steam turns Degraded, and names the source that failed, when only one of its two sources answers. When neither answers, the card is Unknown with the real error instead of Outage.
- A failed player-count request no longer blanks the CS2 Europe card; the count is left out.
- CS2 Europe's "fewer than 40% of relay points" rule is exact for every number of points.

## [0.1.0] - 2026-09-24

First tagged release.

### Added

- One board for fourteen services, each read from one official vendor source:
  - Cloud: Google Cloud and AWS
  - Gaming: Steam, CS2 Europe, Epic Games and Fortnite
  - Platforms: Spotify, Apple and Android / Google Play
  - AI: Grok, ChatGPT and Claude
  - Updates: MikroTik RouterOS and Apple OS releases
- Five health states: Operational, Maintenance, Degraded, Outage and Unknown. A source that times out or changes its format shows Unknown with the reason. It is never counted as operational.
- Summary cards across the top of the board: how many services are operational, what needs attention, and how many sources could be read.
- Server-side snapshots refresh every two minutes. A page load right after the snapshot expires gets the last snapshot while a fresh one loads. The Refresh button cannot trigger more than one vendor sweep every 15 seconds.
- Each failed collector writes one `collector_failed` JSON log line with the service, the failure kind (http, timeout, network or parser) and the latency.
- Docker Compose services that run the checks in the shared [github-base-images](https://github.com/greenblacked/github-base-images) CI images, with no local Node needed.
- CI:
  - typecheck, tests, build and a server-render smoke test on the pinned Node 22 and on Node 24;
  - CodeQL and dependency review;
  - one triage comment per pull request that explains failed checks;
  - an hourly job that checks the live vendor endpoints and opens one issue for each broken source.

[Unreleased]: https://github.com/greenblacked/status-page/compare/v0.9.0...HEAD
[0.9.0]: https://github.com/greenblacked/status-page/compare/v0.8.1...v0.9.0
[0.8.1]: https://github.com/greenblacked/status-page/compare/v0.8.0...v0.8.1
[0.8.0]: https://github.com/greenblacked/status-page/compare/v0.7.2...v0.8.0
[0.7.2]: https://github.com/greenblacked/status-page/compare/v0.7.1...v0.7.2
[0.7.1]: https://github.com/greenblacked/status-page/compare/v0.7.0...v0.7.1
[0.7.0]: https://github.com/greenblacked/status-page/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/greenblacked/status-page/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/greenblacked/status-page/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/greenblacked/status-page/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/greenblacked/status-page/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/greenblacked/status-page/compare/v0.1.1...v0.2.0
[0.1.1]: https://github.com/greenblacked/status-page/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/greenblacked/status-page/releases/tag/v0.1.0
