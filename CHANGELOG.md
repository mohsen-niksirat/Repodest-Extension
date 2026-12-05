# Changelog

All notable changes to **Repodest for GitHub**. The format follows
[Keep a Changelog](https://keepachangelog.com/) and the project uses
[Semantic Versioning](https://semver.org/).

## [2.1.0] — 2026-12-05

Tiny lazy boot loader and native Chrome Side Panel / Firefox Sidebar companion.

### Added

- **Tiny Lazy Boot Loader (`content/boot.js`)** — replaces eager 200+ KB injection on all `github.com/*` pages with a ~1.5 KB route check that requests full script injection (`RP_ENSURE_APP`) only on repository, PR, and repository-search pages.
- **Native Chrome Side Panel & Firefox Sidebar (`sidepanel/`)** — persistent companion panel showing active tab's Health Score, Security Hygiene, quick Auto-fit Digest copy, Health Report copy, and Recent Repos, patched automatically for Firefox `sidebar_action` in `tools/build.mjs`.
- **Harness Upgrades** — updated `tests/harness-server.js` for `data-dark-theme` (`dark_dimmed`) and `/tree/...` / `/blob/...` subfolder routes.

## [2.0.0] — 2026-12-05

Client-side import tracing, security hygiene scorecard, SPDX license breakdown, multi-repo context cart, and optional LLM tab autofill.

### Added

- **Diagram Import Tracing & SVG Edges** — added client-side `extractImportSpecs` / `resolveImportEdges` (JS/TS, Python, Go) and **Trace imports** button in the Diagram tab, rendering directional Bezier dependency edges in `graphToSvg` plus a **Download SVG** export.
- **Security Hygiene Scorecard & SPDX License Breakdown** — added `securityHygieneScan` (11 path-based checks for `.env`, keys, `SECURITY.md`, Dependabot, `.gitignore`) and clickable License fact cards revealing `SPDX_MAP` permissions, conditions, and limitations.
- **Multi-Repo Context Cart** — pin selected files across multiple repositories into `rp_cart` (`chrome.storage.local`) and copy one combined multi-repo Markdown digest.
- **Optional LLM Tab Auto-fill** — added `optional_host_permissions` for `claude.ai`, `chatgpt.com`, and `gemini.google.com` with an Options toggle and `RP_SEND_LLM` service-worker bridge to paste or attach large digests automatically.
- **PR X-Ray Inline File Risk Badges** — highlights high-risk files (`Auth`, `Migration`, `CI/CD`, etc.) directly inside GitHub's *Files changed* diff headers.

## [1.9.0] — 2026-12-05

Extension-native productivity features, smart context packing, and API/SPA performance upgrades.

### Added

- **Context-Aware Branch & Subfolder Detection** — parses active branch/tag ref and subfolder path from GitHub `/tree/<ref>/<subpath>` and `/blob/<ref>/...` URLs, with a one-click **Digest folder** action when browsing a subdirectory and automatic fallback to `default_branch` if needed.
- **Auto-Fit & Per-File Token Inspector** — added `RPDigest.autoFitSelection()` (prioritizing manifests, entrypoints, and core source files within 75% of the selected model's context budget) and a collapsible **Heaviest selected files** breakdown with one-click file exclusion.
- **Prompt Template Library** — save, apply, and delete reusable custom prompt templates in `chrome.storage.local` (under Preset → Custom).
- **Quick Command Palette (`Ctrl+K` / `Cmd+K`)** — fuzzy-searchable command modal inside the sidebar for instant tab jumps, Auto-fit, Folder Digest, Vulnerability Scan, Health Report / Mermaid copy, width toggle, and Settings.
- **Direct Send-to-LLM from PR X-Ray** — one-click Claude / ChatGPT / Gemini buttons directly below the PR Review Digest action.

### Performance

- **Cache Index (`rp_cache_index`)** — tracks entry timestamps and byte sizes in a lightweight index so `cacheSize()` avoids loading all cached repo trees with `get(null)`.
- **Unified `repo:` / `score:` Cache & Request Deduplication** — `fetchScore()` reuses fresh `repo:` cache entries with 0 API calls, and concurrent identical fetches share one in-flight promise (`RPApi._dedupe`).
- **Sliding Concurrency Pool & Rate-Limit Short-Circuit** — `RPDigest.generate()` uses an 8-worker sliding pool instead of chunk barriers, and search-badge fetching halts immediately on `RATE_LIMIT` / `rateRemaining === 0`.
- **Modern SPA Routing** — uses `window.navigation` (`navigatesuccess`) alongside Turbo/popstate and guards `<title>` mutations against URL-unchanged updates.

## [1.8.0] — 2026-12-05

Critical reliability fixes and a full **Mission Control** UI/UX redesign aligned with the Repodest web app.

### Added

- **3-Tier Design Tokens & 3 GitHub Themes** — native support for GitHub `dark`, `dark_dimmed`, and `light` modes across both the Shadow-DOM sidebar and the Options page.
- **UI Craft & Accessibility (WCAG 2.2)** — unified SVG icon system (replacing structural emojis and adopting the Repodest flask mark), fixed button contrast (`--on-accent`), `:focus-visible` rings, 32px+ hit targets, layout-matched loading skeletons, typed error alerts, GPU-only motion ladder with `prefers-reduced-motion`, and RTL fixes (`dir="ltr"` heatmap, `border-inline-start`).
- **Drawer Ergonomics & Digest Dock** — moved `.rp-fab` to the same edge as the panel, added drag-to-resize drawer width (`380px–680px`) with a Compact/Wide toggle, sticky Digest action dock with GPU `scaleX` token meter, tree filter chips (`All`, `Code only`, `No tests`, `Selected`), indeterminate folder checkboxes, and full EN/FA localization for the Diagram tab.
- **Options Page Polish** — emerald token system with Light/Dark/Dark Dimmed support, PAT show/hide toggle, and dedicated Cache status feedback.

### Fixed

- Fixed broken **Open Settings** button in the sidebar by routing `RP_OPEN_OPTIONS` through `background/service-worker.js`.
- Fixed `homepage_url` and report links from `/repodest/` (404) to `/Repodest/`.
- Fixed race conditions on recent-repos history, force-refresh diagram cache, and mid-digest repo navigation.
- Fixed potential `RangeError` stack overflow in `rpIndexTree` on very large repositories, pre-sorted tree nodes, and replaced $O(K \cdot N)$ `validateArchGraph` directory check with $O(1)$ prefix lookup.
- Guarded `toggleInTab` injection to `https://github.com/*` URLs and guarded `RP_OSV` against non-JSON error bodies.
- Ported `stripCommentsAndWhitespace` A12 safety guards from `repodest/core.js`.

## [1.7.0] — 2026-11-28

- Emerald Mission Control palette refresh in sidebar and GitHub search-badge refinements.

## [1.6.0] — 2026-11-24

- Added **Diagram** tab with heuristic architecture graph, CSP-safe local SVG renderer, Mermaid `.mmd` / JSON / AI prompt export, and web deep-links.

## [1.5.0] — 2026-11-21

Three practical additions on top of the shared Repodest engine — all
100% client-side, bilingual (EN/FA + RTL) and theme-aware.

### Added

- ⚔️ **Compare tab (Battle mode)** — pit the current repo against any other
  public repo (`owner/repo` or a GitHub URL, Enter to run). 11 metrics side
  by side — health, stars, forks, watchers, open issues, size, freshness,
  license, CI, tests, README — with per-metric winners and an overall
  verdict. Lower-is-better metrics (issues, size, days since push) are
  handled correctly; missing data shows as a tie, never a crash. If the
  other repo's tree needs a token, the four tree-based checks are marked
  unknown instead of failing.
- 🕘 **Recent repos** — the Health tab remembers the last 12 repos you
  analyzed as one-click chips with their health score (stored in
  `chrome.storage.local`, deduped case-insensitively, capped). A "Clear
  history" button wipes the list.
- 📋 **Copy health report** — one click copies a shareable Markdown report
  (score, 10-check table, repo facts, language breakdown, links) to the
  clipboard, ready to paste into issues, docs or chats.

### Tests

- 30 new assertions (**153 total**): compare engine (winners, ties,
  lower-is-better, null safety), recent-history helper (dedupe, cap,
  invalid entries), Markdown report builder, EN/FA string parity.
- Verified end-to-end in a real browser via the E2E harness: compare vs
  `facebook/react`, recent chips across soft navigation, report copy,
  Persian/RTL rendering.

## [1.4.0] — 2026-11-11

Performance and reliability pass on top of the shared Repodest engine.

### Performance

- Lazy boot: the sidebar mounts only on repository, pull-request and search
  pages; every other GitHub page pays just the route check.
- Settings are cached in memory for the session and invalidated through
  `chrome.storage.onChanged` — previously every API request re-read 11 keys.
- GitHub requests run in parallel: metadata + languages, the three activity
  endpoints, and PR metadata + the first files page. Repository load is two
  round trips instead of three.
- A single `chrome.storage` read returns both the fresh and the stale cache
  entry (was two reads per fetch); the cache self-prunes at 48 entries / 14
  days and orphaned ETags are removed.
- The file tree is indexed once (folder file lists, selectable files, parent
  links), so folder checkboxes are O(1) and large repos no longer recompute
  subtrees on every paint.
- Health score and selection sizes are computed once per load instead of on
  every render.
- Digests fetch eight files in parallel (was five); API calls have a 30-second
  timeout and raw file fetches a 20-second timeout.

### Fixed

- Force refresh no longer caches an empty language breakdown when GitHub
  answers `304 Not Modified`.
- Pull requests with more than 100 files are paginated up to 300, and
  truncated PRs show whole-PR additions/deletions instead of only the fetched
  files.
- Activity tab shows a real error with a retry button instead of spinning
  forever after a failed/`EMPTY` response.
- PR X-Ray retries itself (not the repository) after an error, and still works
  when the repository metadata request fails.
- Folder checkboxes in mixed folders (text + binary files) can now be
  unchecked; goal presets skip lockfiles and binary files.
- Code smells are scanned on raw text, so TODO/FIXME comments are detected
  even when the token shrinker strips comments from the digest.
- XML digests escape a literal `]]>` inside CDATA sections.
- Fixed double-encoded characters in the digest header/signature markers and
  in the E2E harness.
- Vulnerability scan covers `pyproject.toml` and `composer.json` as well, plus
  `~=` requirements, extras and optional dev dependencies.
- `chrome.storage` memory fallback supports `get(null)` (used by cache tools).
- Accessibility: the closed panel is `inert` (out of the tab order), file and
  folder checkboxes have labels, and the panel keeps `aria-hidden` in sync.

### Added

- Tests grew from 99 to 118 assertions (settings cache, pruning, PR
  pagination, new manifest parsers, raw-text smell scan, CDATA safety).
- The local harness serves `/owner/repo/pull/N` pages so PR X-Ray can be
  exercised without GitHub.
- CI now builds both store zips on every push.

## [1.3.0] — 2026-10

- OSV.dev dependency scan, search-result health badges, PAT-graceful
  degradation.

## [1.2.0] — 2026-09

- Code smell scan, Firefox build, zero-dependency packer.

## [1.1.0] — 2026-08

- PR X-Ray tab, send-to-LLM buttons, ETag quota saver, accessibility.

## [1.0.0] — 2026-08

- First release: health score, languages, activity, LLM digests, bilingual UI.
