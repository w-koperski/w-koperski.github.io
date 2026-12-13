# Wojciech Koperski · Project Desk

Bilingual static portfolio for [koperski.is-a.dev](https://koperski.is-a.dev/). Polish pages start at `/`; their English counterparts start at `/en/`. The source of truth is the content committed to this repository. No database or GitHub API calls are needed to render pages.

## Run and check

Use Node.js 22 (the version used in the Pages workflow) and npm. From the repository root:

```sh
npm ci
npm run dev
```

Open the address printed by the server, normally `http://localhost:4321/`. For a production check, stop the dev server first, then run:

```sh
npm run astro -- check
npm run build
npm run check:site
npm run preview
```

`check:site` reads **dist**, so rebuild after editing. It checks generated routes, references, canonicals, assets, related projects, demos, article metadata and paper citations. The check is offline: it verifies the generated links, not the current contents of remote repositories.

For browser regression checks, leave the preview running. In another terminal run `npx playwright install chromium` once and `npm run check:reader`. If using installed Chrome, set `CHROME_PATH` to its executable instead. `PREVIEW_URL` overrides the default `http://localhost:4321/`. The test exercises the enlarged screen, scrollable samples and the paper → project → filtered list journey on desktop and mobile in both languages.

## Where to make changes

| Task | Files |
| --- | --- |
| Publish a post, pair translations or hide drafts | [BLOG.md](BLOG.md), `src/content/blog/{pl,en}/` |
| Add a project, demo, screenshot or technical paper | [Project authoring guide](PROJECTS.md) |
| Change content validation | `src/content/config.ts` |
| Change static URLs, page titles or route selection | `src/pages/[...path].astro`, `src/pages/404.astro` |
| Metadata, canonical URLs, language links | `src/layouts/Base.astro`, `src/components/Nav.astro`, `src/i18n/` |
| Homepage, project folders, latest post | `src/components/Home.astro` |
| Interactive screen and its photo | `src/components/Computer.astro`, `public/desk.webp`, `public/desk-mobile.webp` |
| Project list, case studies, printable papers | `src/components/Archive.astro`, `Detail.astro`, `Paper.astro` |
| About, skills, email, blog and footer | `src/components/Profile.astro`, `Blog.astro`, `Footer.astro` |
| Shared type, colors, navigation and buttons | `src/styles/base.css`, `public/favicon.svg` |

### Computer interactions

The monitor overlays HTML on a cutout photo. The desktop asset is 1600 × 1320, the mobile crop 1000 × 1320. If replacing either, recalibrate `.screen` inset percentages against the glass and check the 570px breakpoint. The enlarged view moves the same controls into a native dialog, preserving the current slider value, board stage and request state. The outer close icon uses a centered SVG with zero padding to avoid viewport-dependent alignment.

The three samples run locally on illustrative data. The price alert appears when the target exceeds 42 zł; the board moves one card through three stages; the HTTP example toggles between two simulated responses. Escape returns from a sample to the desktop, then closes the dialog. With JavaScript disabled, the three icons are ordinary project links.

## Hosting and releases

`.github/workflows/deploy.yml` builds on pushes to `main` or manual dispatch, checks the output, uploads `dist` and deploys to GitHub Pages. Branch pushes alone do not publish. In repository settings use GitHub Actions as the Pages source, the `github-pages` deployment environment and the custom domain `koperski.is-a.dev`. DNS and HTTPS are configured separately from this repository.

The site assumes a domain root, not a repository subdirectory. A domain migration needs updates to `astro.config.mjs`, `CNAME`, `public/robots.txt`, canonical checks, metadata fallbacks and separately hosted demo URLs. Check the sitemap, direct loads of nested routes, the custom 404 and at least one external demo after deployment. Generated `dist/` and local QA exports are not source files.
