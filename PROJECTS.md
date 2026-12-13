# Project directory and technical papers

## Reader guide

Open `/projects/` or `/en/projects/`. Search by name, technology or description and combine with a category. The URL stores `q` and `category`. Copy it to share the same results. Example: `/en/projects/?category=python-cli`.

- **Desktop (1024px and up):** hover over a row or use Tab to select it. Press Enter to open the project. On a code row, Shift + Enter focuses the code pane; use the arrow keys or scroll inside it. Escape returns to the row.
- **Smaller screens:** use **Show preview** to expand a sample below the row. Swipe within code to see long lines and the bottom of the excerpt. The controls are separate from the project link.
- **Read paper** opens a permanent page at `/projects/<slug>/paper/` or `/en/projects/<slug>/paper/`. The action is available on the detail page and inside the explorer. Back links retain filters. Without scripts, follow a project link, then its paper.
- **Print / save PDF** opens the browser print dialog. Select a printer or Save as PDF. The print stylesheet removes navigation, buttons and decoration. Browser print also works without scripts. The HTML pages are the canonical papers; PDFs are generated on demand.

## Add or change a project

1. Pick a stable lowercase, hyphenated slug. Copy a similar record from `src/content/projects/` and its matching file from `src/content/papers/`. Both filenames must be `<slug>.json`. Renaming them changes both URLs.
2. Fill in the project title, category and category emoji, year, technology list, source repository URL and concise `description.pl` and `description.en`. The allowed categories are in `src/content/config.ts`; their localized names are in `src/i18n/categories.ts`. Keep the two in sync. Skills pages derive counts and technology lists from these records.
3. Use `longDescription` for additional context and `highlights` for short features. Omit unsupported claims. Set `demoUrl` only for a working HTTPS demo distinct from the source repository. Browser demos hosted alongside the portfolio are separate deployments.
4. `previewData.type` is `browser`, `api`, `cli` or `ml`. Browser screenshots are listed in increasing resolution, for example `/screenshots/kanban-board-1280.webp` and `/screenshots/kanban-board-1920.webp`. Store both under `public/screenshots/`. Use `npm run capture:screenshots -- --project=kanban-board` to refresh just that demo with Playwright and Sharp. Without `--project`, the script refreshes every configured browser demo. Review each capture before committing.
5. For code, supply `codeSnippets` entries with `title` (source path), `language` and `code` (a JSON string with `\n` line breaks). The explorer shows the browser screenshot first if present, otherwise the **complete first stored excerpt**. It does not download the full repository. The detail page shows every stored excerpt. Use actual source and keep the sample consistent with the paper revision.
6. Keep exactly three featured projects. If changing the selection, also update the illustrated folders in `Home.astro`, the samples in `Computer.astro` and the featured checks in `scripts/check-site.mjs`.

## Research and write the matching paper

Use [Price Watcher](src/content/papers/price-watcher.json) as a complete example. A paper is a source review, not a claim that the project was executed or independently benchmarked.

| Field | Required content |
| --- | --- |
| `revision` | Full 40-character lowercase Git commit SHA of the reviewed **project repository**, not this portfolio |
| `files` | Nonempty list of repository-relative source paths at that commit, with exact case. Include the README when citing documented output. |
| `pl` and `en` | Each has the four plain-text fields below. The page supplies translated headings. |
| `problem` | Who needs the project and what constraint makes the problem interesting? |
| `design` | Trace an input through actual components, functions, state or storage. |
| `example` | Walk through a specific input and result. Identify assumptions, sample numbers and README-reported results. |
| `tradeoff` | Explain a design choice, its cost and a concrete limit. |

Review the implementation, not just its README. Compare routes, UI controls and data handling with the portfolio description. Correct both languages when they disagree. Do not attribute personal decisions or measurements that the repository cannot establish. Separate paragraphs with `\n\n` if needed. The renderer escapes text; it does not interpret HTML or Markdown.

For example, from a local checkout of the project, `git rev-parse HEAD` gives the revision and `git ls-tree -r --name-only HEAD` lists tracked files. Check each cited file with `git cat-file -e HEAD:watcher.py` (substitute the actual path). A later upstream push does not update the paper: review the diff, update the revision and paths, and refresh the text and snippets together. `Paper.astro` builds permanent GitHub links using the project’s `githubUrl`, the SHA and each path.

## Acceptance checks

Run the [build and browser checks](README.md#run-and-check). Test both language versions, direct refresh, the paper’s source links, print preview, the empty filter state and returning to a filtered list. The static check requires a paper for each project and the router rejects papers without projects. Remote clones, personal files and PDF exports do not belong in the site build.

## Review record

The initial set covers 28 projects in two languages. Each record links to the revision used for the write-up, so it remains possible to compare the explanation with the implementation if the upstream project changes. The review covered source files and documentation. It did not rerun training, benchmarks or all external applications.

Two examples of why the implementation matters:

- [Kanban Board](src/content/papers/kanban-board.json): the card component moves cards with left and right buttons, not drag-and-drop.
- [E-commerce Backend](src/content/papers/ecommerce-backend.json): order routes list, create and show orders. The update operation mentioned in the upstream README is not exposed.

The current browser exports were checked at A4 with 15 mm vertical and 16 mm horizontal margins, browser headers and footers off. The source links remain clickable in PDF readers. Longer future papers may span more than one page; inspect page breaks rather than shortening the content to meet a fixed length.
