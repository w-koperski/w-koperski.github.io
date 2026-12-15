---
title: "How I turned my portfolio into Koperski OS"
slug: redesigning-koperski-os
cover: /blog/koperski-os-home-after.webp
date: 2026-12-15
tags: [design, Astro, Three.js, Blender, OpenCode]
summary: "I traded a fake terminal for a beige computer you can actually use. The hard part was deciding when to get the computer out of the way."
description: "I traded a fake terminal for a beige computer you can actually use. The hard part was deciding when to get the computer out of the way."
reading_time: "6 min"
---

At 3:26 in the morning, after getting a website to run inside a 3D computer, I asked for the screen to be switched off.

Just on the homepage. I’d spent so long trying to make the screen convincing that I’d missed the best part of owning an old computer: turning it on.

I’d been circling this idea for a while. In May alone the homepage went from a floating 3D terminal with code particles to Matrix rain to a dark grid with a pretend shell. You could read `whoami`, admire my blinking cursor and click `PING contact`. The cursor was doing a lot of work for a terminal you couldn’t type in.

I work full time and go to university. I make this stuff in the hours left over, and I wanted the first five seconds here to give you some idea of what I find worth staying up for. You should be able to find my name and contact details straight away. I also wanted you to wonder: *does that computer turn on?*

![Before: my name and a green block cursor in a pretend terminal on a dark grid.](/blog/koperski-os-home-before.webp)

![After: my name in navy serif type beside a beige 3D computer with a dark screen, coiled keyboard cable and blue floppy disk.](/blog/koperski-os-home-after.webp)

*The old homepage and Koperski OS, stripped back to the opening view.*

## First, make the language switch behave

I started in OpenCode’s Plan mode and sent the first plan back. My note was to check the live site and improve it “not only visually but also functionally.” Sure enough, opening a Polish URL in an English-language browser could send you straight to the English version. I’d built a bilingual website that second-guessed which language you wanted to read.

The redirect survived the first pass at the new layout. The lead agent had to send the frontend agent back into `Base.astro` to remove the `lang_redirected` script. That’s the kind of follow-up I wanted from the start. Give an agent a file to own, then check whether the annoying thing still happens in a browser. We kept Astro, GitHub Pages, Polish at `/` and English under `/en/`.

## Please leave the screen blank

The first rebuild was still navy and mint. I asked for another pass on a separate branch. Looking through five design references, I kept coming back to the idea of an object that doubled as navigation. I used `gemini-4-neon` and `Nano Banana 3` in the Gemini Web UI for the concept art. My take on Japandi borrowed the proportions of an early Macintosh, the detailing of vintage Japanese electronics and the quiet of a Scandinavian furniture catalogue. Warm plastic, light from the upper left, one blue floppy disk. No houseplant.

The most useful line in the image prompt was “No content on the screen whatsoever.” That blank rectangle was where the website went. In the first version, `Computer.astro` positioned HTML over a still image with `inset: 17.2% 32.05% 48.8%`. Enlarging the screen moved the same controls into a native dialog. It’s a lovely solution, provided nobody moves the camera.

I wanted to move the camera.

![Nine reference views showing the case from different angles, the keyboard, the mouse and a dark desk composition.](/blog/koperski-os-references.webp)

*The reference sheet. The front view gave me the opening for the glass. The three-quarter views told me how far back the case went.*

I chose a custom Blender model over an image-to-3D conversion because I cared about the exact shape of the hole in the front. `scripts/computer.py` builds the rounded lip and the recess down to the glass. A separate agent had the wonderfully specific job of building the peripherals with two functions, `box` and `tube`. The keyboard cable in `scripts/peripherals.py` is a helix wound around a gently sagging curve. Together the scripts export `public/computer.glb`.

I’d asked for a gloomy desk on the right, even suggesting we invert individual letters of my name where they crossed into the dark. Here’s the awkward bit of that version, preserved for posterity.

![Early browser build: the last letters of my name switch from black to white across a hard seam beside the glowing blue monitor.](/blog/koperski-os-dark-desk.webp)

I liked the trick. I didn’t like what it did to the *k* in Koperski. I asked for white, an invisible desk and a headline that stayed put as the camera moved. My next piece of art direction was “shadow is cut from the right.” Out went the long floor shadow. Now four soft patches under the hardware do the job. My name gets the big Fraunces serif, the introduction gets DM Sans, and the little monospaced buttons give away what’s coming.

## “Everything just flickers”

That was my feedback on the zoom. The renderer was resizing its drawing surface every frame. Worse, the monitor was showing a texture that said “Hello” until the end of the move, when a different desktop took its place. You could see the handoff. I wanted the website to be inside the computer from the start.

The trick in [`src/desk.ts`](https://github.com/w-koperski/w-koperski.github.io/blob/6ad0e52/src/desk.ts#L116-L131) is to teach CSS where the glass is. Three.js renders the case. For each frame of the move, I take a plane the size of the desktop, put it at the glass, run it through the camera’s view and projection matrices, then convert the result to browser pixels. CSS gets a `matrix3d()` for the actual dialog. The drawing buffer stays the same size through the zoom. The text is still text.

I asked for a pause. The scene expands for 520 ms, holds the wide shot for 140 ms, then the camera spends 900 ms moving in. A pin of light stretches into a line and the picture opens vertically. Zoom out and the same timeline runs backwards. With reduced motion enabled, the camera goes straight to the end.

There’s a cost to that bit of theatre. The model alone is 840,820 bytes. `Base.astro` keeps Three.js in a separate bundle and only imports the scene on the homepage when the viewport is at least 1,024 pixels wide and the device reports both hover support and a fine pointer. On detected software renderers, the drawing buffer tops out at 720 pixels wide and the materials get simpler. A phone gets the illustrated computer and a touch launcher. If WebGL drops out, the illustration is still there.

## The window you’re reading this in

One question came up in planning: should a shared link make you sit through the boot sequence? I picked “Already zoomed in.” If somebody sent you this article, you skipped the whole thing. On desktop, `Base.astro` wraps the page in one application window and CSS puts `crt.webp` around it. Maximize is a class and a preference in `sessionStorage`. Close takes you to `#desktop`. **Zoom out** takes you home. I got a surprisingly long way with one window and the browser’s Back button.

That window also taught me where to check the agents’ work. GPT-6.3 Astra had split the launcher and the inner pages between two Muse Ember frontend agents. Sensible file boundaries. Unfortunately, the same menu bar was about 64 pixels tall on the launcher and 46 in an app. Every time I changed pages the computer appeared to flinch. I chose to reserve the CRT effect for power on and off. Both bars now measure 46 pixels on desktop, and `scripts/check-reader.mjs` compares their bounding boxes.

One thing I *did* want to change was the glow from the screen on the plastic rim. On desktop, scroll back past that dark screenshot and watch the rim. `src/bezel.ts` averages 27 samples along each edge, using an 8 × 8 copy for local images. It saves the four colours between pages so the light doesn’t have to start from scratch every time you open a window.

## One more button

There’s a little arcade behind the smiley on the [desktop](/en/#desktop). I picked the smiley over a visible folder because I wanted people to stumble across it. My final request was to make the secret button more obviously clickable. It now says “Click me!” or, on a phone, “Tap me!” I’m comfortable with this level of secrecy.

In 2026 I can get an agent to build another version of a page faster than I can decide whether I like it. The best use of my spare hours was sitting in front of those versions, switching languages, closing windows and asking why the desk needed to be there at all. I kept the coiled cable. I cut the desk. And I left you the pleasure of turning the computer on.
