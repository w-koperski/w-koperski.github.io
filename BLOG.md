# Publishing on the portfolio

Each post is a Markdown file. In GitHub, choose **Add file → Create new file** or use a local editor. For English, create `src/content/blog/en/my-first-post.md`. For Polish use `src/content/blog/pl/my-first-post.md`.

```md
---
title: "A note from my desk"
description: "What I learned while designing this site."
cover: /blog/desk.webp
date: 2026-12-13
draft: true
---

Start the article here. The page already uses the title as its main heading.

## First experiment

Write Markdown here. Use fenced code blocks with a language name for code.
```

- Use lowercase letters, digits and hyphens in the filename. It sets the permanent URL, e.g. `/en/blog/my-first-post/`.
- Translations are optional. Use the same filename in the other language to pair posts. Until then the language switch opens the other blog index. When a language has no posts, its index and homepage show the other language’s entries with a language label.
- Put images in `public/blog/` and use `![Description](/blog/filename.webp)`. The optional `cover` image appears in the file viewer and link previews.
- For a screenshot that is not ready yet, put `![Description](/blog/optional-filename.webp)` in its own paragraph. The build skips that paragraph until you add the sanitised file to `public/blog/` and rebuild. Restart `npm run dev` to pick up added or removed screenshots locally.
- `draft: true` excludes the file from generated pages, including local previews. Remove that line or set it to `false` to preview and publish. Drafts committed to a public repository are still readable in Git. The date sorts posts; it does not schedule publishing.

Run `npm ci` once, then `npm run dev`. Check `/blog/` or `/en/blog/`. To check the publication build, run `npm run astro -- check`, `npm run build`, then `npm run check:site`.

Commit the file. The homepage, blog index and sitemap update at build time. Once this redesign is merged, commits on `main` trigger the existing GitHub Pages deployment. Feature branch pushes do not publish.
