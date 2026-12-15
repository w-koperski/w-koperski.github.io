---
title: "Brzechwa na Bykowinie: an independent redesign concept for SP23"
cover: /sp23/sp23-masthead.webp
name: Brzechwa na Bykowinie
label: SP23
post: cheap-agency-grade-web-dev
plDescription: "Zaprojektowałem i zbudowałem na lokalnym WordPressie autorską koncepcję strony SP23. Na fikcyjnych historiach sprawdziłem, jak nauczyciel przesyła tekst do redakcji. Projekt pro bono, bez udziału szkoły."
role: "Independent designer and developer: art direction, WordPress and migration testing"
client: null
subject: "Szkoła Podstawowa nr 23 w Rudzie Śląskiej"
status: "Self-initiated pro bono prototype · staging only"
stack: [WordPress, PHP, CSS, JavaScript, Python, Beautiful Soup, SQLite, WebP, OpenCode]
year: 2026
description: "I built an independent pro bono WordPress concept on local staging. A duck in one red trainer ties the pages together, and fictional stories let me test the publishing workflow without using pupil data in the demo."
---

My first design gave the school a calendar it didn’t need. My second gave a duck one red trainer and put a hippo in charge of the library.

I kept the hippo.

I built this **independent pro bono concept** on local staging. I haven’t shown it to the school. The design choices and assumptions about how staff might use it are mine. The portfolio demo uses fictional content, test accounts and original illustrations.

The name **Szkoła Podstawowa nr 23 im. Jana Brzechwy w Rudzie Śląskiej** gave me my design brief. How much of a Polish children’s book could I fit into a school website before it got in the way of looking up lunch?

![The SP23 prototype: school name in navy serif type, the illustrated façade, a duck with an enormous blue comma beside her beak and a row of shortcuts.](/sp23/sp23-masthead.webp)

## 1. Two reasons to open the website

A parent looking for lunch information shouldn’t have to read the school magazine. A former pupil browsing a chronicle might happily spend half an hour in it. I used those two imaginary visits to decide what belonged at the top of the page.

I was doing this alongside full-time work and university. With no design budget and no appetite for maintaining a second school information system, I wanted the short route to stay short. I put a VULCAN shortcut in the header. In the demo it opens a local explanation, with no external login. *Stołówka* (canteen), *Świetlica* (after-school care), *Dokumenty* and the school calendar get one row under the masthead. The fictional chronicle has a link under *Szkoła* and its own illustrated invitation on the homepage.

### The first idea I threw out

The first draft OpenCode gave me, *Dziś w 23* (“Today at 23”), opened like a school planner. One page showed the date, lunch and deadlines. The other carried the latest news. A continuous-line 23 turned into a bookmark beside the next date.

I dropped the planner. VULCAN already covers that job. Every extra date on a homepage is a date someone has to remember to change.

I asked OpenCode for more Brzechwa and easier editing instead. For the prototype, I imagined one lead teacher using a **Redaktor** account to review and publish stories. Other teachers would use restricted **Nauczyciel** accounts to write and submit drafts. I could test that division of work without hard-coding anyone’s account or assuming I knew how SP23 actually handles publishing.

## 2. Turning a poet’s name into an illustration brief

The revised plan was called *Brzechwa na Bykowinie*. I wanted the real building and a character a child could spot again on another page. The duck in one red sneaker was a nod to Brzechwa’s poem *Kaczka Dziwaczka*. The image model volunteered the enormous blue comma beside her on the concept sheet. For a primary school named after a poet, it seemed a shame to erase it.

The casting changed as the plan got more specific. The vegetables from *Na straganie* were originally arguing in the library margin. The hippo was peering into the anniversary album. Once I had the school illustration, the vegetables moved to the canteen and *Hipopotam* put on tiny glasses and took a book to the library. Much easier to remember which page you’re on. We considered a portrait of the patron, a set of school supplies and even 3D. Four source images were enough.

![The library hippo reading a blue book, alongside the canteen’s carrot, parsley, cabbage, onion, beetroot and dill.](/sp23/library-and-canteen.jpg)

### Three example prompts

I generated the illustrations myself in the Gemini web UI with `gemini-4-neon` at the highest reasoning setting and `Nano Banana 3`. OpenCode helped write the briefs and later processed the files. I’ve written fresh examples below to demonstrate the approach. They’re not the original prompts. The important part was choosing one drawing of the school and using it as a visual reference for everything else.

**The school**

> Imagine the opening spread of a Polish picture book. Draw the façade from the reference in fine pen, keeping its proportions recognisable. Wash the windows in yellow and the roof in blue. Keep the sky empty so I can add it in code. Place a small white duck with a red trainer and a blue comma well clear of the walls. Leave the lettering to me.

**The character sheet**

> Make a six-panel sheet for a web designer. Draw the same duck in two rows of three, with a clear margin inside each cell and no visible grid. Try a stride, a book, a peek, an envelope, a detective’s lens and a wave. Keep the white feathers, lone red trainer and loose black line consistent. Each drawing should still make sense on its own.

**The canteen**

> Give the vegetables in a market basket a disagreement worth illustrating. Let a carrot lean in to speak, a cabbage look doubtful and a beet interrupt. Borrow the loose ink and coloured washes from the school drawing. Keep the scene low and wide, with bare paper around every leaf and no words in the picture.

My first brief aimed for a cut-paper look. The result I chose felt closer to an old Polish children’s book in ink and watercolour. I liked it enough to change direction.

- **Paper.** The grain comes from a 320 × 148 pixel piece of `school.png`. Mirroring the crop horizontally and vertically made a 640 × 296 tile. `style.css` lays `paper.webp` over warm `#fffef9` at 43% opacity.
- **Type.** The pairing survived the first plan: locally hosted **Brygada 1918 Bold** for headings and **Source Sans 3** for reading and controls.
- **Ink.** My first choice was `#16243B`; the theme uses `#152f57`, with `#cf3e27` for red and `#ffda62` for yellow.

Keeping the school name in HTML meant I could change its line breaks on a phone without asking Gemini to redraw a single window.

## 3. Building the publishing system

### Where the agents met

I used OpenCode in two phases. First, `gpt-6.3-astra` on high reasoning organised the audit, plan review and illustration briefs. Once I’d supplied the four originals and chosen a publishing model to test, Astra handled the theme and importer. The other agents got small, independent assignments. I made the design decisions and reviewed the rendered result.

`muse-ember-1.1` workers prepared the duck sheet, the section illustrations, the content export and later the footer. DeepSeek V4.1 Flash workers built `plugin/sp23-panel/` and set up an isolated Polish WordPress installation with SQLite. The useful part of that division was agreeing on what crossed each boundary: transparent files with predictable names, a JSON record with a slug and an image URL, a story type that the public theme knew how to query.

### Four PNGs, fourteen WebPs, seven ducks

Separating white feathers from white paper was the hard part. The first flood fill slipped between pen strokes at the crest and made the duck’s head transparent. The worker closed small gaps in the ink mask, filled the enclosed areas and softened only the outside edge. We could see the difference immediately on navy.

![The first cutout lost most of the duck’s face. The corrected mask keeps the head white on navy.](/sp23/duck-cutout-comparison.jpg)

The hippo’s glasses and book pages also lost their whites. Meanwhile the vegetable drawing had arrived on slightly cream paper despite the explicit white-background request. Treating every pale pixel the same ate into the light root vegetable. Sampling the local paper colour and separating the outside from enclosed whites worked better. A later rule intended to fix gaps among the leaves also selected a large area inside the hippo. That was a good point to stop insisting on one mask for both drawings.

The six poses plus the duck I cut from the school image, comma and all, made seven. Along with two versions each of the façade, hippo and vegetables, and the paper tile, that’s 14 WebPs in `assets/web/`, copied into `theme/sp23/art/`. The page doesn’t download the whole set. The school image has 840w and 1800w `srcset` candidates, about 85 KB and 374 KB respectively, with high fetch priority. The library uses the 600-pixel hippo; the canteen uses the 800-pixel vegetables.

### The migration failed twice in two different places

I tested the migration separately from the portfolio demo. The private test used Python, Beautiful Soup and the WordPress REST API. I started with a small sample, then fetched posts in batches of up to 100. The shareable version contains neither the source records nor a tool to fetch them.

One easy way to lose content was to clean it too early. Elementor can put video URLs in `data-settings` with escaped slashes. A pattern looking for ordinary `//` missed them. I had to recover those URLs before removing the wrappers.

**First failure: every cover disappeared from the export.** The request used `_embed=1` but its `_fields` list included `_embedded` and omitted `_links`. [WordPress documents that both belong in the selection](https://developer.wordpress.org/rest-api/using-the-rest-api/global-parameters/). Removing the field restriction restored every cover URL without an extra request per post.

**Second failure: the lead story still had no picture.** The image URL was in JSON. The remote server returned HTTP 200. The rendered card had no image tag. Checking the imported post showed that `_sp23_image` was missing. The importer skipped existing slugs to protect edits, so another run couldn’t repair existing records through the creation path. I kept that protection and moved the missing-metadata check into a separate pass.

The importer printed `0 new records`. Then a separate, one-off WP-CLI check looked up every source slug, required a non-empty body and compared the saved cover URL with the source. It printed my favourite line of the evening: `unmatched posts: 0`.

Review also caught a way to fool myself: when a local page was missing, `sp23_url()` could send me to the original site. A working link could hide a failed migration. The fallback now stays local.

For the portfolio version I replaced that importer with a demo setup script. `import.php` requires a command-line run, `SP23_PREVIEW=1`, matching home and site URLs and a loopback host. It populates an empty installation with invented pages, four illustrated stories and a sample document. All the art lives in the theme.

### A small theme and a separate staff plugin

`theme/sp23/` is a classic PHP theme. `index.php` handles the front page, singular content and listings, including search and missing pages. `header.php` and `footer.php` frame them. `functions.php` registers theme support and loads `style.css` and `footer.css` through `wp_enqueue_scripts`. The public side uses CSS Grid, Flexbox and small inline scripts. There’s no custom block library to keep in sync with the staff panel.

The three dropdowns (*Szkoła*, *Uczeń*, *Rodzic*) come from `sp23_sections()` in PHP. They use `<details>` and `<summary>`, with the same `name` as the search disclosure. The script handles outside clicks, Escape and focus. At 940px and below a Menu button controls the navigation; a `<noscript>` rule exposes the links without JavaScript. Staff can edit a page’s content directly, but changing those menu groups still takes a code edit.

The plugin has two custom post types. **`sp23_story`** has its own capabilities and a Polish writing screen built around `wp_editor()`. **`sp23_doc`** uses page permissions and the native block editor. Ordinary pages stay ordinary pages. The story review queue works like this:

1. A teacher with `sp23_teacher` (*Nauczyciel*) chooses **Nowa historia**, writes a draft and can add photos. The panel limits that teacher’s media picker to their own images.
2. **Wyślij do recenzji** changes `draft` to `pending`. The author can read the submission but can’t keep editing it under the reviewer’s feet.
3. The lead editor can return it to `draft` with a note in `_sp23_review_note` or publish it. Resubmission clears the old note.

![Two test accounts on local staging. The teacher dashboard starts empty. After submission, the editor dashboard shows one test story waiting for review.](/sp23/editorial-handoff.webp)

The form and list actions arrive through separate hooks, `admin_post_sp23_story_save` and `admin_post_sp23_story_transition`. Both handlers verify a nonce. The list’s `transition_story()` method calls `SP23_Workflow::save_story()` so both paths check permissions, authorship and state on the server. A hidden Publish button alone wouldn’t protect that second route.

The demo deliberately mixes two kinds of stories. The homepage asks `WP_Query` for four published items across `post` and `sp23_story`. The `pre_get_posts` hook applies the same two types to the main news query for *Aktualności*. *Dokumenty* is a page with a short introduction followed by published `sp23_doc` entries. I disabled the document post type’s own archive so the page could own that address.

## 4. What the last review changed

**The mobile menu opened, but Tab went straight past it.** The button came after the links in the document. I had the button moved before the navigation and kept its visual position with CSS. In the browser test, Tab now reached *Szkoła*. One Escape closed the open section and a second returned focus to Menu.

**The tablet passed the width check. Then I saw the screenshot.** At 768px the second line of the first three shortcuts read, in order, “a”, “a”, “y”. Nothing overflowed. Technically impeccable.

![Two screenshots at 768 pixels. Above, the last letters of Stołówka, Świetlica and Dokumenty wrap onto a second line. Below, all three fit.](/sp23/tablet-shortcuts.webp)

We removed `overflow-wrap:anywhere` from the shortcuts, tightened the gaps from 741 to 940px and gave *Kalendarz roku szkolnego* a `12rem` flex basis. At 320px the two columns are deliberately unequal.

**Search made permanent pages look like old news.** In the prototype, a search for *Stołówka* returned a dated result. Now only news shows a date; results say *Strona*, *Dokument* or *Aktualność*. A review agent caught *Rekrutacja* appearing twice with two current-page markers, plus an empty header search box after a search. Both were fixed. A disposable copy let me test a published document and homepages with zero, one, two or three stories without disturbing the imported archive.

**I sent OpenCode a screenshot of the footer.** The SVG wave was solid navy. The footer behind it was translucent navy over paper. They looked almost the same, which was considerably worse than looking deliberately different. The fix shares one ink variable, leaves the area above the wave transparent and overlaps its base by one pixel. Samples at 360, 768 and 1920px gave the same RGB value on the wave and below it: `(21, 47, 87)`.

**The duck waved before I got there.** The original entrance animation could finish on page load. I asked for a scroll trigger, then asked to move it later. `IntersectionObserver` now adds `in-view` at 75% visibility and removes it only once the artwork leaves the viewport. The reading duck and footer duck both stayed still at 65% and moved at 83% in the desktop and phone checks. CSS limits the animation to visitors who haven’t requested reduced motion.

The plugin’s ten standalone tests passed, including returning a draft for corrections, rejecting an unauthorised publish and refusing another teacher’s cover photo. Those tests use WordPress stand-ins. The check I cared about most ran on local staging. A browser script submitted a sample story through a teacher test account, published it through an editor test account and found it on both the prototype homepage and *Aktualności*.

There’s a wrinkle in that successful test. Immediately after login, the teacher account landed on *Profil* and the editor account on *Kokpit*. The script then went straight to *Panel SP23*. The prototype’s footer still links to the general WordPress admin area. My next iteration would point that link at the panel. The easiest writing screen in the world is a lot less useful if your first task is finding it.

### Who gets the 3 a.m. alert?

I run a personal staging stack on a grandfathered Oracle Always Free A1 instance with 4 vCPUs and 24 GB of RAM. I use Coolify for deployments and Grafana for monitoring and alerts. That’s my existing allocation. The WordPress checks described here ran locally.

I’d keep my own stack for staging. If a school ever ran a site like this in production, I’d choose institutional or commercial hosting under its control. [Oracle’s Free Tier FAQ](https://www.oracle.com/cloud/free/faq/) says the free tier has no SLA. An alert on my phone tells me something broke. It doesn’t give anyone a recovery commitment or access to the backups during my exams.

There’s a separate [RODO question for any school](https://www.gov.pl/web/edukacja/ochrona-danych-osobowych-w-szkole--poradnik-uodo-i-men): who has access to pupil photographs and contact messages, under what terms, and who can remove them? Those decisions belong with the institution, along with appropriate [processor terms](https://gdpr-info.eu/art-28-gdpr/) and [security measures](https://gdpr-info.eu/art-32-gdpr/). Commercial hosting alone doesn’t settle them.

My prototype stops at staging. The demo has no pupil records, class photos, external documents or working contact form. I kept the school’s name and postal address. The sample menu is plain text, so I can check how it reads on a phone without reproducing a real notice.

The hippo can stay. The question I’m left with is less picturesque: could a teacher find the panel, submit a story and make a correction without asking me for directions? My script knew exactly where to click. A first-time writer wouldn’t have that advantage.
