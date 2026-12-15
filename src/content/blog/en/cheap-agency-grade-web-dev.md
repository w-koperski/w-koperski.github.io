---
title: "What it cost me to prototype an agency-grade school website"
slug: cheap-agency-grade-web-dev
date: 2026-12-15
cover: /sp23/duck-cutout-comparison.jpg
tags: [WordPress, OpenCode, AI, Design, Wolontariat]
description: "I built an independent pro bono redesign concept on local WordPress staging with a zero-złoty design budget. The best savings came from rejecting the first plan and making a duck stand on a dark background."
reading_time: "7 min"
---

The first time my beautiful white duck appeared on a navy background, most of her head disappeared.

![Two versions of the same duck in one red sneaker. On the left the background shows through her head; on the right her white feathers are intact.](/sp23/duck-cutout-comparison.jpg)

That picture is my answer to two questions about AI-assisted web development. Can I afford custom illustrations for a whole website now? Yes. Can I go to bed as soon as the agent says it saved six transparent WebPs? Apparently not.

The idea came to me on a whim one afternoon. I work full time and go to university. In the gaps around both, I wanted to see how far I could take a redesign of the public website of SP23, a primary school in Ruda Śląska.

This was my own **pro bono design experiment**. I wrote the brief myself, with **0 zł** to spend on a designer. I haven’t shown the concept to the school.

By that evening I had a working prototype on local WordPress staging, with an illustrated theme, a news archive and a Polish staff panel. I tested the publishing flow with two accounts playing teacher and editor. The portfolio version uses fictional stories and illustrations instead of real pupil photos. That’s the scope I’m pricing here.

![SP23’s illustrated masthead: the school building, four shortcuts and a duck. A blue comma nearly her own size floats beside her beak.](/sp23/sp23-masthead.webp)

On the concept sheet the image model put a giant blue comma next to the duck, unasked. I couldn’t quite bring myself to correct the punctuation at a Polish primary school named after the poet Jan Brzechwa.

## The price of doing it twice

Here’s what buying roughly comparable pieces of work in Poland looks like. These are published starting prices, before VAT. Each buys a different scope.

| Work | Advertised starting price |
| --- | ---: |
| [PAGIX](https://pagix.pl/assets/price-list/cennik-stron-internetowych-wordpress.pdf): UX/UI and a custom WordPress theme covering the homepage, one interior layout and contact | 10,500 zł |
| [The New Look](https://thenewlook.pl/strony-internetowe-cennik/): dedicated WordPress theme, up to ten individually designed subpages, custom plugins and integrations | 13,650 zł |
| [Aphrodi](https://aphrodi.eu/uslugi/grafiki-i-ilustracje): five brand illustrations in one style | 2,200 zł |

Pair the first web package with the illustration series and you get **12,700 zł net**. That’s a rough benchmark for buying those services. It tells you nothing about what SP23 would spend. The illustration package includes revision rounds and agreed rights. I spent my revision rounds in a temporary folder called `duckwork`.

Here’s my side of the ledger:

- **Planning and integration:** `gpt-6.3-astra` on high reasoning in OpenCode, via two ChatGPT Plus subscriptions. At [the US list price](https://help.openai.com/en/articles/6950777-what-is-chatgpt-plus) of $20 each, that’s **$40 a month** for both. Charging the full month to one afternoon would be creative accounting.
- **Execution:** I wanted `muse-ember-1.1` at max reasoning on the OpenCode Go free tier. The project records confirm the free Muse route for much of the work, but show `default` reasoning effort for those delegated calls. The free route cost me no separate per-task fee.
- **Art:** I used `gemini-4-neon` at the highest reasoning setting and `Nano Banana 3` in the Gemini web UI, then brought the PNGs back into the project. I used my Google AI Pro plan with a student discount, so I didn’t pay separately for each image.
- **Labour:** my own spare time. I didn’t run a stopwatch. The prototype stops at staging, so these numbers exclude production hosting and support.

For SP23 alone, OpenCode recorded about **2.91 million input tokens, 197,000 output tokens and 37.44 million tokens read from cache**. I keep those counters separate. None of them tells me how much useful code I got.

<figure>
  <a href="/sp23/omniroute-analytics.png"><img src="/sp23/omniroute-analytics.png" width="1008" height="701" loading="lazy" alt="OmniRoute, all projects: OpenCode Go handled 53.8% of tokens, OpenAI Codex 38.6% and NVIDIA NIM 7.6%. Of 57.3 million input tokens, 46.6 million came from cache and 10.7 million didn’t. Output: 463,600 tokens."></a>
  <figcaption>OmniRoute, 14 December, 18:00–20:15 CET. This is the whole account, split by provider. A model can reread a whole stylesheet from cache to give me one line of CSS.</figcaption>
</figure>

What changed for me was the price of another attempt. I could ask for a second pass on six feather outlines, a separate review of the importer and a test at a particularly awkward tablet width without commissioning another round of work. My scarce resource became the time to look at the result and decide what deserved another pass.

Here’s that awkward width. At 768 pixels, the page fit the screen perfectly. The second line of the first three shortcuts read “a”, “a”, “y”.

![Two screenshots at 768px. Before the fix, the last letters of Stołówka, Świetlica and Dokumenty sit on their own lines. After the fix, all three words fit.](/sp23/tablet-shortcuts.webp)

Removing `overflow-wrap:anywhere` and giving the calendar link a little more room fixed it. I’m glad I asked for a screenshot as well as an overflow check.

## Why “build me a website” gets expensive

I think most cheap-looking vibe-coded sites have the same problem: the model has to invent a client, a visual identity and a reason for every section while it’s writing the CSS. You end up spending the evening taking things out.

My first plan for SP23 was called *Dziś w 23*. It was quite lovely. A two-page school planner, today’s date, upcoming deadlines, a hand-drawn 23 that turned into a bookmark. I rejected it. The school already used VULCAN for that job. Every deadline on my lovely new homepage would give someone at school another place to keep it up to date.

It’s considerably cheaper to delete a paragraph than a calendar.

On a phone I gave the shortcuts two rows. One tap on *Stołówka* gets you to a readable menu. The vegetables can have the corner.

![Three 390px phone screenshots of the independent demo: the homepage shortcuts, a hippo reading on the library page and the illustrated canteen with a fictional text menu.](/sp23/phone-sections.webp)

The second plan started with the school’s patron, children’s author Jan Brzechwa. I picked a Polish storybook look, Brygada 1918 for big titles, Source Sans 3 for reading, dark ink, warm paper and small hits of yellow and red. I generated the school first. Once I liked the drawing, it became the reference for **every** companion prompt. I settled all three with OpenCode before writing the theme and fine-tuned the colours in the browser.

The most useful art direction I gave was about empty space. I needed to separate six poses from one sheet. Leave enough room around each silhouette and the same duck can carry mail on the contact page and go looking for missing pages with a magnifying glass.

![The demo’s contact and 404 pages on mobile. The same duck carries an envelope on one and examines the missing page through a magnifying glass on the other.](/sp23/duck-mobile-pages.webp)

I also kept the building, the duck and the sky separate. That let me raise the sun behind the roof, fly the paper plane in and draw the underline under *nr 23* using CSS. The drawing of the building stays put.

![A paper plane flies in, the sun rises and a red line appears under “nr 23”. The duck waddles into place. The improbable blue comma comes too.](/sp23/masthead-motion.gif)

## What I actually delegated

I gave the Muse workers file boundaries. One got `assets/kaczka.png` and the six cutouts. Another got the hippo and vegetables. A third tested a content export with an agreed JSON format. The footer brief went as far as naming the two files it could change. Astra would load the stylesheet.

Here’s how I’d write a similar assignment today. This example is new, not a quotation from the build:

> Take the six drawings on the duck sheet and make one transparent WebP per pose. Work only in the art output directory. Put the results on navy and send me a contact sheet. If the background shows through an eye or a feather, fix the mask before calling it done.

Two DeepSeek V4.1 Flash workers handled the staff plugin and the local WordPress setup. Astra kept the public theme and the joins between pieces. That last job mattered: the plugin could publish `sp23_story` just fine, but the original homepage query only asked for ordinary posts. A teacher could have done everything right and still seen nothing on the front page.

I tested the join with two fictional accounts. The author starts with an empty desk. After I submit a story about a paper plane, the editor has exactly one item waiting for review. Then comes the important bit: checking what a visitor can see after publication.

![The staging dashboards before and after submission. Autor demo has no drafts; Redakcja demo has one fictional paper-plane story in the review queue.](/sp23/editorial-handoff.webp)

The small briefs kept the lead conversation useful. It needed to know the filenames and whether the duck survived a dark background. It didn’t need a running commentary on every attempt to rescue one pale root vegetable.

## Who caught what

**The art worker caught the duck.** A flood fill had crept through gaps in the ink around her crest. Closing the gaps before filling the interior fixed the head. The brief required a dark-background proof, which is why the worker got to see its mistake. On white, the missing white looked impeccable.

**A fresh reviewer caught two active links for one page.** *Rekrutacja* appeared at the top level and inside *Rodzic*. Both announced themselves as current. We kept the top-level link and also fixed the header search field forgetting what I’d just typed.

**I caught the footer.** The checks had passed. I sent OpenCode a screenshot anyway. The yellow wave had a strip of blue above it and two different navies below it. Then I asked for the duck to wave as I scrolled down. At the first threshold she was already waving when I could see a quarter of her. I settled on three quarters. The agent wrote the patches. I supplied the deeply technical acceptance criterion that I’d like to see the duck.

![The reading duck lifts and settles on the chronicle link. Below the yellow wave, the footer duck rocks gently and two stars brighten in turn.](/sp23/chronicle-footer-motion.gif)

Both GIFs replay here so you can catch the details. On the site, the bottom illustrations wait until they’re 75% visible, then play once. They reset when they leave the screen. With reduced motion enabled, the illustrations stay still.

## The checklist I’d use next time

1. Walk the old site. Find three things visitors need quickly and one task someone repeats every week.
2. Review a plan before authorising implementation. Delete anything another system already does well.
3. Pick type, colour roles and one reference image. Write the whole prompt set, including cropping, backgrounds and where each asset will sit.
4. Give each worker a file boundary, an output example and a way to prove it worked. Keep one owner for integration.
5. Test the joins: submit as a teacher, publish as an editor, find the story as a visitor. Check a phone, a tablet, a keyboard and an empty archive.
6. Count subscriptions, usage, spare hours and operating costs separately. Say which parts you tested on staging and which costs a live site would add.

I’d happily use this setup again. The part I’d defend most fiercely is the time spent arguing with the first plan. I could afford to build a second calendar. I couldn’t volunteer a teacher to keep it current.

[Read the SP23 technical case study](/en/projects/sp23-redesign/)
