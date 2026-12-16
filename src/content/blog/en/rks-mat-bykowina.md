---
title: "How I got Monday into the Tuesday column on a chess club website"
slug: rks-mat-bykowina
description: "I rebuilt the website I look after for RKS Mat in Ruda Śląska. I made it static, retired the news editor and spent rather longer than I’d expected looking at the shadow of a rook."
date: 2026-12-16
cover: /mat-bykowina-media/cover.webp
tags: [Chess, SvelteKit, OpenCode, Bykowina]
draft: false
---

We train on Tuesdays and Thursdays. I opened the calendar on the club website. The little red blocks marked _Zajęcia_ (training) were in the Tuesday and Thursday columns.

Then I read the dates.

![December 2026 on the old site. The 1st is under Wednesday, the 2nd under Thursday and the 7th under Tuesday.](/mat-bykowina-media/calendar-dec2026-rksmat.webp)

The first of December 2026 was a Tuesday. The 7th, sitting quite happily under _Wt_ for Tuesday, was a Monday.

At least I knew who to send the bug report to. I’d written the whole thing by hand.

## Two bugs, one perfectly good column

Here’s a bit of [my calendar code from 2023](https://github.com/w-koperski/rks-mat/blob/00260e300f74331bf9000a917b017e91e00fb029/src/routes/%28home%29/calendar/%2Bpage.svelte#L57-L76):

```js
if (date.day() === 1) {
  tuesdays.push(date.date());
}
```

Day.js counts from Sunday, starting at zero. I’d been carefully collecting Mondays in an array called `tuesdays`. The Wednesdays went into `thursdays`.

So how did the red blocks end up under the right headings? I’d used the same count to work out how many empty squares to leave at the start of the month. December began on a Tuesday, so I left two. Across the top of the grid, though, [I’d put Monday first](https://github.com/w-koperski/rks-mat/blob/00260e300f74331bf9000a917b017e91e00fb029/src/routes/%28home%29/calendar/%2Bpage.svelte#L283-L301). I only needed one.

The second bug moved the first one a column to the right. Fixing `tuesdays` alone would have put us down for Wednesdays.

## I’d given the club a second job

I look after the website for RKS Mat, a chess club in Ruda Śląska, Poland. It’s pro bono work. The design was showing its age and nobody was using the news editor any more. The club already wrote up its matches on Facebook. Anyone looking for the results went to ChessArbiter or ChessManager.

Meanwhile, I was still inviting people to play in the club’s twentieth anniversary tournament. It took place on 13 December 2025. The screenshot of the old site is from 15 December 2026. Anyone taking me up on the invitation would have missed it by a year and two days.

I was reluctant to delete the invitation. It contained four useful links, one for each tournament group. I put the anniversary in the club’s history and the links in the results archive. That left room on the front page for a question I’d still be happy to answer a year from now: **when can I come along for my first session?**

![Two 390-pixel views. On the left, the old invitation to join over a photograph of wooden chess pieces. On the right, a first session enquiry beside a porcelain knight.](/mat-bykowina-media/mat-phones.webp)

## The horse was there all along

The first proposal in OpenCode put a photograph of one of the coaches next to the headline. A later one brought back the wooden pieces in their oval cut-out, along with a single wave from the old site.

We have three coaches. I wasn’t going to let the page layout decide which one was in charge. All three got the same amount of space. I was still short of something to put beside the headline.

I ended up looking at a cup and saucer.

The [town museum](https://muzeum.rsl.pl/wystawy/zbiory/eksponat-miesiaca-aktualna-wystawa) has a set made at Huta Franciszka, a porcelain works in Bykowina, the very district where we train. Locals called it _Porcelanka_. And there was a white knight sitting in the middle of the club badge.

I asked an agent in OpenCode to write a brief for the image generator. I supplied the resulting knight on a grey background, then a rook and a pawn with the same fine burgundy stripe. The agent cut the pieces out and drew the shadows in CSS. That way the knight could jump without taking its shadow with it.

**Try it here.** Switch between the two desktop screenshots, both taken at 1,440 pixels wide. Choose _Try the moves_ and pick a piece to replay its move. _Live_ opens the club website inside the article.

<div style="position:relative;width:100%;aspect-ratio:1440/726;padding-bottom:56px;box-sizing:content-box;outline:1.5px solid currentColor;border-radius:4px;overflow:hidden"><iframe src="/mat-bykowina-media/preview.html#en" title="RKS Mat: compare the homepages, try three moves and browse the live site" loading="lazy" style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe></div>

[Open rksmat.pl at full size](https://rksmat.pl/) · [Compare the two revisions](https://github.com/w-koperski/rks-mat/compare/00260e300f74331bf9000a917b017e91e00fb029...68678ee1e93dbb7e45016206b1b2639e1f758bb4)

## Who cut the end off the rook’s shadow?

In one screenshot the rook’s shadow stopped dead, as though someone had taken a ruler to it. A faint vertical line ran up the page from precisely that point. I found the same line beside the other two pieces.

![Two crops of the rook’s base. The shadow stops at a vertical seam on the left. On the right it fades across the same square.](/mat-bykowina-media/mat-rook.webp)

The element that drew the shadow had a perfectly sensible class name: `shadow`. In Tailwind, that’s an instruction to put a shadow round the entire rectangular box. My shadow had a shadow.

Renaming the class to `floor-shadow` got rid of the line. The abrupt ending took a little arithmetic. The centre of the shadow was 68% of the way across the box and its horizontal radius was 40%. We’d run out of box with 8% still to go. In the [revised CSS](https://github.com/w-koperski/rks-mat/blob/dc16d25a0623c6c4d52fe723e8c6585b8943536f/src/lib/Piece.svelte#L222-L234), that part of the shadow has a box of its own which extends past the edge.

## What if we’re closed on Thursday?

The porcelain knight is now on [rksmat.pl](https://rksmat.pl/). SvelteKit builds the site as static HTML and I publish it on GitHub Pages. For now, the training page shows the venue’s usual timetable. I want a coach to be able to cancel a Thursday by editing a single entry in Google Calendar.

A second agent wrote a small program to fetch the dates and save them in `schedule.json`. I used test data to check [two cases](https://github.com/w-koperski/rks-mat/blob/68678ee1e93dbb7e45016206b1b2639e1f758bb4/src/lib/schedule.ts#L102-L126). **No timetable** means I show the usual hours and ask you to check before travelling. **An up-to-date timetable with no sessions in it** means we’re taking a break. Use the usual hours for both and the quickest way to put every session back on the website is to cancel the lot.

I still owe the club one test. Hand someone a phone, ask them to cancel a single Thursday and see whether the following Thursday is still there.

This time I’ll check the date as well.

[Read the RKS Mat technical case study](/en/projects/rks-mat/)
