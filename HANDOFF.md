# HANDOFF: Xinrui Song application site (quant branch)

State of 2026-11-29, written at the end of a full audit for the session that continues on Claude Opus 5.5. This file replaces the older, layered handoff; that version is in git (`git show e6e6c1f:HANDOFF.md`) if a detail from the v8.2 period is ever needed.

## First five minutes

1. `git pull --ff-only origin main`, then read this file and the last ten bullets of `README.md`.
2. `node --check assets/site.js && node --check assets/details.js`.
3. `python3 -I -m http.server 8013 --bind 127.0.0.1` from the repository root, open `http://127.0.0.1:8013/`.
4. Before changing copy, read "Rules that bind". Before changing layout, read "Design system".

## What this is

A personal site for graduate applications in quantitative finance. Readers are admissions committees and potential advisors. Static files, no build step, no dependencies.

- Repository: `github.com/Suzanneisgenius/Xinrui-Portfolio`, branch `main`.
- Live: `https://suzanneisgenius.github.io/Xinrui-Portfolio/` (GitHub Pages from `main` / root). A push to `main` redeploys within a minute or two.
- Companion demo: `https://suzanneisgenius.github.io/nav-risk-workbench/` (its own repository). The site links to hosted pages only.
- The DS baseline at `~/xinrui-site` is a different site. Never edit it from this work.

## Rules that bind

- **Commits.** No `Co-Authored-By` line and no "Generated with" footer, whatever the tool's default says. Author: `Suzanneisgenius <180459943+Suzanneisgenius@users.noreply.github.com>`. The owner asked for this explicitly.
- **Facts.** Never invent numbers, awards, screenshots or results. Keep each caveat attached to its figure (the Malaria −0.43% with its 95% CI; the Poker 7.17% as the exact risk of one reference case with its three error sources side by side, never summed; SPY/IEF lines are return indices; recent correlations have intervals that include zero).
- **Privacy.** No firm data, account series or internal dashboards. The internship page describes method only. Public contact is the Gmail address and LinkedIn; no phone, no home address. No links to GitHub repository pages (hosted `github.io` pages are fine).
- **Prose.** Short sentences, plain verbs, student-authentic. No "not X but Y", no em dashes, no one-line closers, no triads for rhythm, no "showcase / leverage / passionate / journey".
- **Layout.** No sidebars on reading pages: About and project pages are one column at the full wrap width. The owner rejected a two-column About and a contents sidebar.
- **Skills.** UI edits in this project use `ui-ux-pro-max` as the lead skill, with this file's design rules taking priority. No redesign skill unless the owner names it. Charts never use two y-axes.
- **Log.** Record each change as a dated bullet at the end of `README.md`; update this file when a rule or the structure changes.

## File map

| File | Role |
|---|---|
| `index.html` | Head, header, hero with the three terminal `<template>`s, Experience, Projects root, Skills, About, footer |
| `assets/site.css` | Tokens at the top, then layout by section |
| `assets/site.js` | `PROJECTS` (home order, year, type, summary, tools), `CONTRIBUTION`, `LINKS`, home list, detail renderer, hash router, terminal typing, theme, scroll spy |
| `assets/details.js` | Project copy: title, headline, tagline, chips, metrics, sections, strands, validation. Edit text only; keep numbers and caveats exactly |
| `assets/spy-figure.js` | The SPY/IEF chart as an HTML string (480 KB). Loaded on demand by `loadSpyFigure()` in `site.js`, never from `index.html` |
| `404.html` | Not-found page for GitHub Pages. Absolute URLs only, since it is served at any depth |
| `images/` | Portrait (384px square, shown at 128px), four project screenshots (1280×800), favicon, touch icon, `og.png` |
| `projects/spy-ief/` | The interactive atlas, delivery revision labels-2026-10-08. Replace the whole folder from a new delivery, then re-sync the SPY entry in `details.js` |
| `projects/poker-risk-lab/` | The poker repository's static build, copied unchanged (`npm run build:pages` there, then recopy). Nothing else from that repository may be hosted |
| `malaria_dashboard_v3_8_4.html` | Self-contained malaria dashboard |
| `docs/SKILL-minimal-portfolio-design.md` | The design system as a reusable skill |
| `README.md` | Version history; dated bullets appended at the end |

`LINKS`, one object per project id: `dashboard` + `dashboardLabel`; optional `second` (companion page), `offline` (download), `app` (external live app, rendered only when it holds an `http(s)` URL) and `hint` (the footnote on `app`). The screenshot on a project page links to `app` if present, else to `dashboard`.

## Structure and behaviour

- **Home order:** hero, Experience, Projects, Skills, About. Header pill and ghost nav follow the same order; Contact opens the terminal tab.
- **Hero:** portrait, name, two lines, two buttons (View projects filled, Experience outlined), then the quick links About / Education / Contact / LinkedIn. The first three type their `<template>` into the terminal (4 ms per character, static under reduced motion, `aria-busy` while typing).
- **Experience:** three internships with bullets taken from the owner's resume. **Skills:** four ruled rows of outlined slots; every item also appears in the Education tab or a project's tool list.
- **Project page order:** crumbs, title, subtitle, exhibit (screenshot linking to the live thing; the SPY page adds its data figure), spec sheet, research question, conclusion, private note, "My part", sections, pager. Fixed side arrows on desktop.
- **Routes:** `#/<project>` and `#/<project>/<section-slug>` (headings carry `id="sec-<slug>"`); `#t/about`, `#t/education`, `#t/contact`; `#experience`, `#projects`, `#skills`, `#about`, `#top`.
- **Router rules worth knowing:** a clicked link from a project page lands on its home section and focuses that heading; the browser's Back button restores the old scroll position (the router tells the two apart by a click within 500 ms of the hash change). The footer's "Back to top" stays on a project page. The title takes focus only after an in-page navigation, never on a direct load.

## Design system (do not drift)

- **Type.** IBM Plex Sans 300/400/500 and Plex Mono 400. `.t1` 56/300 (38 on phones), `.t2` 28/300 (24), body 17/1.6 (16), meta 13 mono muted. Reading text on About, Experience and project pages is 18/1.7 (16/1.6 under 720px). Hierarchy from size and grey, never bold. No all-caps labels, no arrows on links except ↗ for external ones (`.ext`).
- **Colour.** `--paper #F6F7F5`, `--ink #1C1F1D`, `--muted #6A716C`, `--faint #B4BAB6`, `--line #DDE2DE`, `--accent #1F3A5F`; dark theme under `html[data-theme="dark"]`. `--faint` is for rules, markers and separators only: it fails text contrast, so the ghost nav and side arrows use `--muted` since 2026-11-29. Accent appears on hover, focus rings and the caret. The terminal is the only dark block.
- **Layout.** `.wrap` max 1248px, side padding `clamp(20px, 8vw, 112px)`; `.detail .wrap` max 1280px with `clamp(20px, 6vw, 86px)`. Hero is a centred 640px card. Section spacing 112px, 72px on phones. No cards, no shadows on content, no rounded boxes except pills, the portrait and the terminal.
- **Components.** Header: brand pill, centred pill nav (hidden under 760px), dark "Email me" pill with the theme toggle. Buttons: 46px pills, one filled and one outlined. Spec sheet: `.spec` > `.spec-row` > `.spec-item`. Jobs: employer, role, dates right-aligned in mono, bullets across the wrap.
- **Motion, complete list.** Terminal typing; colour on hover (200 ms); pill hover background. No scroll-reveal, particles, parallax or count-ups.
- **Removed on purpose, do not bring back.** Particle background, stat tiles, evidence matrix, certificate wall, stack cards, decorative motifs, `[FILL]` placeholders, the facts list in About, the contents sidebar on project pages, Guangdong Bozhong.

## The 2026-11-29 audit

Checked: every route, header and footer link from home and from project pages, Back and Forward, the terminal tabs, both themes, 1440px and 375px, console errors on the site and on the four hosted sub-pages, all external entry points (HTTP 200), local references inside the sub-pages (none missing), copy consistency between sections, and the prose rules.

Fixed (details in the README bullet of the same date):

1. From a project page, the header links Experience / Skills / About landed on the old scroll position, and the footer's "Back to top" left the project page. Both now do what they say.
2. `spy-figure.js` (480 KB) no longer loads on the home page; it loads when the SPY page opens or its row is pointed at, into a slot that reserves the figure's height.
3. Hero buttons carried a stray prose-link underline. Portrait reduced from 800px / 140 KB to 384px / 33 KB.
4. Accessibility: ghost nav and side arrows at readable contrast; theme toggle's accessible name matches its label; 44px hit areas for the header links and quick links; the terminal announces once.
5. Copy: the terminal About tab now says the same as the About section; four "X rather than Y" turns removed from project copy; the internship page no longer claims that every figure derived from firm data stays private (the owner confirmed the resume figures may be public).
6. Cleanup: dead `spyDetail()` and unused CSS and data fields removed; `404.html` and a `<noscript>` note added; page titles use `|`.

## Decided on 2026-11-29

- **Internship figures may be public.** The owner confirmed that the resume figures in Experience (out-of-sample IC +31% from reweighting over equal-weight voting; LSTM Sharpe 1.17 against −0.18 for equal voting and 1.01 for the inventory signal alone; 2 live accounts; a USD ~3.7M strategy) stay on the site. The internship project page itself remains method-only.
- **The risk monitor is counted as 6 indicators and 4 alert levels everywhere.** The project page now shows "Risk indicators: 6": the five scored rules plus an optional drawdown-breach score, the same six the public demo lists. Keep the Experience bullet and the project page on these numbers.

## Decided on 2026-12-06

- **The site follows the owner's current resume** (she keeps it locally; it is not in this repository) for Experience wording. The IC gain belongs to the reweighting, the Sharpe figures to the LSTM, in two bullets.
- **One minor:** Statistics and Data Science (UT's SDS minor). Write "a minor in Statistics and Data Science", never "minors".
- **No coursework on the site.** Do not add course lists back.
- **The China Everbright 41% figure stays** on the site, although the resume dropped it.
- **Guangzhou Futures dates are the employment period: May 2026 – Aug 2026.** She joined in late May and spent the first week in training. The site keeps May; her future resumes use May too. One earlier resume said June, which understates and needs no correction.

## Open decisions (owner only)

1. **About wording.** "I'm applying to graduate programs in quantitative finance" and the closing sentence about graduate training are drafts awaiting her confirmation. They now appear in the About section and the terminal About tab; change both together.
2. **CV button.** Needs a public PDF without phone or address at `cv/Xinrui_Song_CV.pdf`, then a third hero button or a quick link.
3. **Education on the home page.** The owner removed the coursework from the site on 2026-12-06; the Education tab keeps degree, minor, certificate, methods and tools. A short Education section or a GPA line is optional and needs her approval.
4. **Phone navigation.** Under 760px the pill nav hides; sections are reached by the two hero buttons and by scrolling. A compact menu is possible if she wants one.
5. **Workbench review.** Suggestions 2 and 3 from her review of the demo never arrived.
6. **Upstream titles.** The poker sub-pages use an em dash in `<title>`; they are built in the poker repository, so fix there and recopy if wanted.

## Working notes

- The browser caches `assets/*` hard. After an edit run `await fetch('assets/site.css', {cache: 'reload'})` (and the other changed files) in the page, then reload. `?v=N` alone is not enough.
- Smooth scrolling does not animate in the app's browser pane or headless Chrome; test scroll positions with `behavior: 'instant'`.
- Headless Chrome clamps widths under about 500px; use a device-emulation tool for phone checks.
- Multi-line edits are easiest as a small Python script run with `python3 -I`; each replacement should assert that it matches exactly once.
- The Poker "Interactive lab" link runs on Render's free plan and can take about a minute to wake. The link and its footnote exist only while `LINKS['bankroll-risk'].app` holds a URL.
- Poker material lives in `~/poker-analytics-private`; the static build hosted here was made from commit 3fcb028 and its saved numbers match the 7b35a0a figures used on the Poker page.
