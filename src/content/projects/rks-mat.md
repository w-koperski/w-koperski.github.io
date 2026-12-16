---
title: "RKS Mat: cancelling one Thursday on a static website"
name: "Jak odwołać jeden trening na statycznej stronie"
label: "RKS Mat"
cover: /mat-bykowina-media/cover.webp
post: rks-mat-bykowina
plDescription: "Przebudowałem stronę klubu szachowego w Rudzie Śląskiej. Pokazuję, jak rozdzieliłem stały plan od wyjątków i dlaczego dwa błędy kalendarza ukryły się w jednej kolumnie."
role: "Site maintainer: architecture, art direction, integration and verification"
status: "Pro bono · live on GitHub Pages · calendar changes tested with fixtures"
stack:
  [SvelteKit, TypeScript, Python, Google Calendar, GitHub Pages, Docker, Nginx]
year: 2026
description: "The club needed a timetable that could survive a year without a news post. The difficult part was deciding when an empty calendar meant the club was closed."
draft: false
---

I wanted a coach to be able to cancel a single Thursday from a phone without changing what the site said about every other Thursday. I also wanted the site to be useful if nobody signed in for a year. Those two requirements pulled the rebuild of [RKS Mat](https://rksmat.pl/) in different directions.

I wrote the original site by hand and look after it pro bono for the chess club in Ruda Śląska, Poland. I chose the publishing model, directed the redesign, supplied the artwork and reviewed the running result. I used OpenCode agents for implementation, including separate work on the calendar importer, the container build, interface details and verification. I kept the old implementation in the same repository so I could check the result against what I’d actually shipped.

**The static site is live on GitHub Pages.** On 16 December 2026 the public training page showed the venue’s usual hours and `schedule.json` returned `null`. The integration for exceptions exists, but the cancellation below is a controlled test. I haven’t verified a change made by a club organiser in a live calendar.

## 1. Which job needed an editor?

The old homepage invited people to join. Below it sat a news feed. On 15 December 2026 the one published article still invited visitors to the club’s twentieth anniversary tournament, held on 13 December 2025. The club was posting on Facebook and publishing tournament information through ChessArbiter and ChessManager. The unused part was the second place I’d given people to write it all up.

![Original homepage: wooden pieces behind a centred invitation to join, with the calendar and news in the navigation.](/mat-bykowina-media/mat-home-before-desktop.webp)

_Before. The top 726 pixels of the public homepage at 1,440 × 900. The next step was to join the club._

![Rebuilt homepage: a porcelain knight beside a first-session enquiry, with Training and Tournaments directly in the navigation.](/mat-bykowina-media/mat-home-after-desktop.webp)

_After, at the same size and crop. The button now asks about a first session. Below the crop are the usual training days and directions._

The cost of that old feed extended beyond the homepage. In the [legacy layout loader](https://github.com/w-koperski/rks-mat/blob/00260e300f74331bf9000a917b017e91e00fb029/src/routes/%28home%29/%2Blayout.server.ts#L5-L14), even a visit to an information page depended on a PocketBase posts query. The homepage made another posts query, expanded the authors and fetched achievements and tournaments. Sorting by descending start date answered “which event starts last?” when the visitor wanted “what can I play next?”

I considered WordPress. It would have given the club a familiar place to edit articles, but I couldn’t identify anyone who wanted to maintain another set of articles. The recurring task had an entirely different shape: change one date, one series or one competition link. I split the content by who could keep it accurate.

| Content                                                    | Who changes it                              | How it reaches a visitor                                 |
| ---------------------------------------------------------- | ------------------------------------------- | -------------------------------------------------------- |
| Contact, coach profiles, club history and selected results | Site maintainer                             | Reviewed source files, rendered to HTML at build time    |
| Match reports                                              | Club contributors                           | A link to the club’s existing Facebook page              |
| Registration, pairings and results                         | Tournament organiser                        | A separate link for each group on the tournament service |
| Training, breaks and upcoming competitions                 | Designated calendar editors, once connected | A small public file read by the browser                  |

This leaves a real maintenance cost. If the club changes its regular hours permanently, I still need to update the fallback text for visitors without JavaScript. In return, the first visit, directions and results archive all work without a database request.

I didn’t have a production database backup to migrate. I used the public pages, the repository’s original photos and the tournament records. The anniversary invitation survived as a milestone with four working group links. The old gallery returned HTTP 500 during the audit. That told me what visitors saw, not why it failed. I linked to the club’s photos rather than reconstructing albums I couldn’t verify.

## 2. Why the old calendar looked right

The red blocks appeared under Tuesday and Thursday, exactly where I expected them. The useful test turned out to be checking the date in the corner of the square.

![Old December 2026 grid: the 1st is under Wednesday and the 7th is under Tuesday. Red training labels appear under Tuesday and Thursday.](/mat-bykowina-media/calendar-dec2026-rksmat.webp)

_The original public calendar, captured on 15 December. The 1st was a Tuesday and the 7th was a Monday._

There were two independent errors in [the same component](https://github.com/w-koperski/rks-mat/blob/00260e300f74331bf9000a917b017e91e00fb029/src/routes/%28home%29/calendar/%2Bpage.svelte#L38-L84). It used the weekday number for both the recurrence and the grid offset.

```js
daysBefore = date.startOf("month").day();
```

[Day.js starts at Sunday, numbered zero](https://day.js.org/docs/en/get-set/day). The component put weekday 1 in `tuesdays` and weekday 3 in `thursdays`. It had generated Mondays and Wednesdays. Meanwhile, the [grid started on Monday](https://github.com/w-koperski/rks-mat/blob/00260e300f74331bf9000a917b017e91e00fb029/src/routes/%28home%29/calendar/%2Bpage.svelte#L283-L301). For Tuesday 1 December, the expression above inserted two blank cells where it needed one. Every date in the screenshot moved one column to the right.

That put Monday the 7th under the Tuesday heading. A test that asserted only the column would have passed. Correcting just the generated weekdays would have made the red blocks look wrong.

The same code skipped a fixed summer interval, replaced the last eligible date in `tuesdays` with Grand Prix and gave each day four slots. I could have repaired the grid with `(day + 6) % 7`. That still would have left the decision about next month’s tournament in a loop I maintained. The replacement shows an ordered agenda. Grand Prix requires an explicit entry.

## 3. Following one cancellation across the system

There are two paths into the page. A normal build supplies an HTML timetable. A separate, optional path supplies dated exceptions. The browser needs to know whether that second path has anything authoritative to say.

```text
Maintainer → Git → SvelteKit → HTML and assets ─────┐
                                                    ├→ Pages release
Organiser → shared calendars → Python → JSON ───────┘       │
                         (optional build step)             ↓
                                                Browser: agenda()
```

### The editing boundary

The intended setup uses two dedicated public calendars, one for training and one for tournaments. The club grants editing rights in Google Calendar. The website has no sign-in screen or route that can write an event. The importer only needs to read public events. Its access configuration stays in the build environment.

Public is the important word here. Filtering the site’s output cannot make a public calendar private. The [organiser guide](https://github.com/w-koperski/rks-mat/blob/68678ee1e93dbb7e45016206b1b2639e1f758bb4/sync/README.md) calls for separate calendars with public titles, no participant lists and no private notes. For a cancellation, the editor chooses just that occurrence of the recurring event.

### Why fetch a series twice?

The [Python importer](https://github.com/w-koperski/rks-mat/blob/68678ee1e93dbb7e45016206b1b2639e1f758bb4/sync/schedule_sync.py#L803-L867) asks Google for individual occurrences, including deleted ones. It also fetches the parent record of each distinct training series. An occurrence answers **what happens on this date**. Its parent answers **which days we normally meet**. Moving a Thursday to Friday changes only the first answer.

A deleted occurrence may lack its usual start and end. If its original start survives, the importer can use the parent’s duration to reconstruct the cancelled slot. A deletion with no usable date is skipped. A private parent also excludes its occurrences, even if an individual occurrence has default visibility.

Three details mattered during review:

- **A future series is visible too early.** Looking a year ahead can return both sides of a planned weekday change. The summary checks the series start and last observed occurrence against today in Warsaw before admitting its weekdays.
- **An announcement is not necessarily a closure.** An all-day training notice beginning with _Przerwa_ (break) suppresses ordinary sessions starting in that interval. Other notices leave them alone. A moved session or an explicitly entered Grand Prix can still appear during a break.
- **A forward-only query loses yesterday’s results.** Training starts at the beginning of today. The tournament query also looks back 365 days. Both windows end 365 days ahead. The hand-picked archive holds older events independently of that moving window.

The importer limits each calendar to 2,000 events and the output to 2 MiB. It extracts HTTPS links on the two accepted tournament domains and discards the surrounding description. A host check can tell me a link goes to ChessManager. It can’t tell me whether it’s the right tournament. I checked the anniversary’s four group pages against the event and date separately.

### What the browser receives

This is the cancelled row from a **fictional test**, in the format consumed by the page:

```json
{
  "title": "Juniorzy",
  "kind": "cancelled",
  "start": "2027-01-07T17:15:00+01:00",
  "end": "2027-01-07T19:00:00+01:00"
}
```

The surrounding file carries `updatedAt`, the normal `weekdays`, `trainings` and `tournaments`. In the test I fixed the browser clock to 5 January 2027, supplied two Thursdays and changed only the first row’s `kind`. The following crops show the real training page rendered by the local Docker build.

![Test timetable before the edit: both 7 and 14 January say Trening and show 17:15 to 19:00.](/mat-bykowina-media/schedule-before.webp)

![Test timetable after the edit: 7 January says Odwołane in red; 14 January still says Trening.](/mat-bykowina-media/schedule-after.webp)

_The browser received two different responses for the same URL. This proves it can display one cancellation without losing the next session. It doesn’t exercise Google’s editor, the importer or a deployment._

The [calendar store](https://github.com/w-koperski/rks-mat/blob/68678ee1e93dbb7e45016206b1b2639e1f758bb4/src/lib/calendar.ts#L5-L47) requests the file from the same site, validates it and keeps the last valid response in memory. An eight-second timeout bounds a request. The store recalculates the display every minute and refreshes the data every fifteen minutes while visible, as well as when the tab becomes visible again.

The distinction between recalculating and downloading matters. If a request fails, yesterday’s notice still has to expire. [The decision function](https://github.com/w-koperski/rks-mat/blob/68678ee1e93dbb7e45016206b1b2639e1f758bb4/src/lib/schedule.ts#L102-L131) takes the current time as an argument so the tests can cross midnight without waiting for it.

| Input on this visit                       | What the visitor gets                                                                                         |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| No usable file and no previous response   | Regular days, venue timetable and a request to confirm before travelling                                      |
| Fresh file with no weekdays and no events | _Przerwa w zajęciach_ (a break), without regenerating sessions                                                |
| One cancellation followed by a session    | The cancellation remains visible; the next playable date is selected separately                               |
| File at least 24 hours old                | A prompt to confirm. Specific training dates and upcoming tournaments are suppressed; past results can remain |

The in-memory copy lasts only while the store is active. It isn’t a persistent offline cache. Without JavaScript, the visitor gets the printed fallback, including its limitations.

### A Sunday that lasts until Monday

An all-day tournament ending on Sunday can arrive with Monday as its exclusive end. The importer subtracts a day for the results listing. The event stays current through Sunday in Warsaw. When someone downloads an `.ics` file, the [exporter](https://github.com/w-koperski/rks-mat/blob/68678ee1e93dbb7e45016206b1b2639e1f758bb4/src/lib/export.ts#L25-L44) adds the day back. Training notices retain exclusive ends throughout, so applying the same conversion to both would introduce another off-by-one error.

Cancelled sessions and notices are excluded from the download. Timed entries use UTC, and long lines are folded by UTF-8 byte length so a Polish letter cannot be split in half. The download is a copy. A subsequent cancellation won’t reach someone who imported it yesterday.

## 4. A static build still needs a failure policy

I first built a container for a small server. Node and pnpm compile the site in the build stage. The runtime is unprivileged Nginx serving static files on port 8080. A short-lived Python process can replace the timetable on a shared volume. It validates the whole document, writes a temporary file in the same directory and renames it into place. A reader sees either the previous file or the complete new one. On persistent storage the helper also keeps the previous valid version for recovery.

The [production workflow](https://github.com/w-koperski/rks-mat/blob/68678ee1e93dbb7e45016206b1b2639e1f758bb4/.github/workflows/pages.yml#L18-L64) took a different route. GitHub Pages hosts the output. When calendar integration is configured, a scheduled build can fetch both calendars and copy the validated file into the release before upload. The schedule has four slots per hour. A failed sync blocks that release. The previous deployed site remains available, and its timetable ages under the browser’s 24-hour rule.

There is **no shared writable volume on the Pages path**. The build uses a temporary directory, so the helper’s local recovery file is not a backup across runs. A release also has a larger failure boundary: a bad calendar can hold back an unrelated change to the club history. And a scheduled build followed by a browser refresh is not a fifteen-minute delivery guarantee.

Hosting also changed the URLs. Nginx can resolve `/treningi` to an HTML file and send an HTTP redirect for an old link. The Pages build emits directories with trailing slashes. It uses the configured base path for images and the timetable. A [post-build script](https://github.com/w-koperski/rks-mat/blob/68678ee1e93dbb7e45016206b1b2639e1f758bb4/deploy/pages.sh#L1-L24) writes small HTML redirect pages with a fallback link. When I checked the old calendar path on the live site, it returned HTTP 200 with a redirect document. A status-only smoke test would have missed the distinction.

## 5. The shadow had a shadow

The old homepage clipped a wooden chess photograph to an ellipse and moved it on scroll. One proposed replacement led with a coach’s portrait. I rejected that hierarchy: all three coaches should have the same space and the same access to a full biography. A second proposal retained the old cut-out. The more useful reference was already in the club badge.

I supplied a porcelain interpretation of the white knight, followed by a matching pawn and rook. The material refers to [Bykowina’s former porcelain works](https://muzeum.rsl.pl/wystawy/zbiory/eksponat-miesiaca-aktualna-wystawa). The pieces are new illustrations. Separating them from the board let us animate a move without shipping a video or a 3D scene.

In [Piece.svelte](https://github.com/w-koperski/rks-mat/blob/68678ee1e93dbb7e45016206b1b2639e1f758bb4/src/lib/Piece.svelte#L13-L30), each square is a polygon. Its apparent size decreases with rank. The knight starts one file across and two ranks away from its destination. On a phone the board is sheared, so the starting horizontal displacement changes too. The pawn and rook share their motion with their shadows. The knight needs a separate path because its shadow stays on the board during the jump.

I spotted a hard edge beside the rook and a faint vertical seam beside all three pieces. A movement test could pass while the shadow was visibly wrong: it checked the piece’s bounds and the alignment of the transforms, not the pixels at the edge of a gradient.

![Two development screenshots of the same rook base. The left shadow stops at a vertical edge; the right one fades across the square.](/mat-bykowina-media/mat-rook.webp)

_Two stages of the redesign, at the same scale. The seam and the cut-off had different causes._

The element called `shadow` picked up Tailwind’s box-shadow utility. The browser drew a second shadow around the entire rectangular layer. Renaming it `floor-shadow` removed the seam. The longer gradient was centred at 68% of the layer width with a horizontal radius of 40%. Its right edge belonged at 108%.

Widening the moving layer would have changed what a percentage translation meant. Instead, the [fix](https://github.com/w-koperski/rks-mat/blob/68678ee1e93dbb7e45016206b1b2639e1f758bb4/src/lib/Piece.svelte#L222-L239) kept the contact shadow on the original layer and put the cast shadow on a pseudo-element starting at 28% with a width of 80%. Same centre, same radius, enough room to fade. I checked the rendered edges on desktop and phone as well as replaying the moves.

## 6. What I can sign off

The [repository comparison](https://github.com/w-koperski/rks-mat/compare/00260e300f74331bf9000a917b017e91e00fb029...68678ee1e93dbb7e45016206b1b2639e1f758bb4) spans the hand-coded site, the static rebuild and the Pages adaptation. I kept three kinds of evidence separate:

- **Automated behaviour.** I reran 20 Python tests and seven TypeScript tests on the Pages revision. They cover mocked calendar responses, recurrence changes, breaks, date boundaries, rejected links, recovery and exports. They do not prove that a club account has the right permissions.
- **Rendered behaviour.** During the rebuild, the local browser checks sampled each of three moves at 13 viewport widths. The screenshots here add evidence about the appearance of the final frame. The two January views use fictional events.
- **Production.** I checked the public homepage, training page, legacy calendar route and timetable response. The redesigned site was serving the fallback. I have no basis for claiming improved attendance, fewer enquiries or time saved by organisers.

My remaining acceptance test starts with a phone, not a JSON file. An organiser should cancel one Thursday, leave the following week alone and then restore the first session. I’ll check the published page and a fresh calendar download after each change. If the organiser needs me to explain which occurrence to edit, I still have work to do.
