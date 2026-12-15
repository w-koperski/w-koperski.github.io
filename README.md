# Wojciech Koperski · Koperski OS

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

`check:site` reads **dist**, so rebuild after editing. It checks generated routes, local links, canonicals, assets and article metadata offline.

For browser regression checks, leave the preview running. In another terminal run `npx playwright install chromium` once and `npm run check:reader`. If using installed Chrome, set `CHROME_PATH` to its executable instead. `PREVIEW_URL` overrides the default `http://localhost:4321/`. The test exercises the launcher, blog, article images and arcade on desktop and mobile in both languages.

## Where to make changes

| Task | Files |
| --- | --- |
| Publish a post, pair translations or hide drafts | [BLOG.md](BLOG.md), `src/content/blog/{pl,en}/` |
| Change content validation | `src/content/config.ts` |
| Change static URLs, page titles or route selection | `src/pages/[...path].astro`, `src/pages/404.astro` |
| Metadata, canonical URLs, language links | `src/layouts/Base.astro`, `src/components/Nav.astro`, `src/i18n/` |
| Homepage and file viewer | `src/components/Home.astro`, `src/components/Files.astro` |
| Add a project | Copy `src/content/projects/sp23-redesign.md` to a new slug, update the frontmatter and body, and put screenshots in `public/`. `post` is the optional English blog slug. |
| Interactive screen and fallback images | `src/components/Computer.astro`, `public/desk.webp`, `public/desk-mobile.webp` |
| 3D scene, lighting and model | `src/desk.ts`, `src/bezel.ts`, `public/computer.glb` |
| About, skills, email, blog and footer | `src/components/Profile.astro`, `Blog.astro`, `Footer.astro` |
| Shared type, colors, navigation and buttons | `src/styles/base.css`, `public/favicon.svg` |

### Computer interactions

The monitor overlays HTML on a 3D scene or a still image. The desktop fallback is 1600 × 1320, the mobile crop 1000 × 1320. If replacing either, recalibrate `.screen` inset percentages against the glass and check the 570px breakpoint. The enlarged view uses a native dialog.

The desktop opens Projects, Blog, Skills, About and Contact. The smiley opens the arcade. Escape steps out of the game, then the arcade, then the desktop. With JavaScript disabled, the page links still work.

## Hosting and releases

`.github/workflows/deploy.yml` builds on pushes to `main` or manual dispatch, checks the output, uploads `dist` and deploys to GitHub Pages. Branch pushes alone do not publish. In repository settings use GitHub Actions as the Pages source, the `github-pages` deployment environment and the custom domain `koperski.is-a.dev`. DNS and HTTPS are configured separately from this repository.

The site assumes a domain root, not a repository subdirectory. A domain migration needs updates to `astro.config.mjs`, `CNAME`, `public/robots.txt`, canonical checks and metadata fallbacks. Check the sitemap, direct loads of nested routes and the custom 404 after deployment. Generated `dist/` and local QA exports are not source files.
