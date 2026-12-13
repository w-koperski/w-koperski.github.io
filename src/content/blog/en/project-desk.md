---
title: "A working desktop inside a photograph"
description: "The computer on my homepage is a still image. Its screen is a small web page, and the tricky part was making it work on a phone."
date: 2026-12-13
---

Open [the homepage](/en/) and click **Prices** on the blue screen. Move the slider below 42 zł. The alert disappears. A short video could show that interaction, but it couldn’t let you choose the threshold.

## The glass is the boundary

The computer started as an AI-generated image with a blank monitor. The three icons are ordinary links laid over the glass. With JavaScript off, each opens the corresponding project page. With JavaScript on, each opens a small interactive example using sample data.

The important measurements are the four edges of the screen, expressed as percentages of the photo. The screen scales with the case:

```css
.screen {
  position: absolute;
  inset: 17.2% 32.05% 48.8%;
}
```

## What changed on a phone

Keeping the entire photo meant shrinking the controls to make room for a mouse and a floppy disk. The mobile crop trades those objects for bigger targets. That changes the left and right edges of the glass, so the mobile layout uses different horizontal offsets.

There’s also an **Enlarge screen** button. It moves the existing controls into a dialog. Try setting a price first, then enlarging the screen. The slider stays exactly where you left it because it’s still the same input.

The desktop uses one fixed example price. [Price Watcher](/en/projects/price-watcher/) is the actual Python tool that reads prices and saves their history.
