# StudySprint — Smart Study Planner

**Live Demo:** https://manthan-sreerama.github.io/studysprint/ (no login or account required)
**Repository:** https://github.com/manthan-sreerama/studysprint
**Built for:** IAIB 2026 Screening Project

StudySprint is an offline-first, browser-based study planner built to solve a common student blind spot: working hard without seeing where study hours actually go, which subjects are drifting behind, or which topics need revision first.

Every session logged inside **Capture** flows instantly into **Command Centre**—updating rolling 7-day study totals, weekly goal progress, subject breakdowns, weakest-subject detection by confidence (**Grasp**, 1–5), and live date-based revision **Alerts**. All data stays private in browser `localStorage`, works across desktop and mobile without a server or login, and includes optional JSON/CSV export.

## Key Features (IAIB 2026 Requirements)
- **F1 — Capture (Add & Validated Logging):** Log Date, Subject, optional Topic, Minutes studied, and **Grasp** (Confidence 1–5) with strict inline validation rejecting blank fields, non-positive or excessive durations, impossible calendar dates (e.g., Feb 30), and future dates. Includes inline `Save to Library` vs `This Session Only` subject management.
- **F2 — Archive (Persistent Saved History):** All sessions save locally in versioned `localStorage`, persist across refreshes and browser restarts, and display strictly newest-first.
- **F3 — Edit, Delete & Undo:** Edit any session in place or delete with a 5-second Undo toast; totals, charts, progress trackers, alerts, and the top status bar recalculate immediately.
- **F4 — Search & Filtering:** Filter **Archive** instantaneously by subject, inclusive date range, and case-insensitive text search across subjects and topics.
- **F5 — Command Centre (Goal & Dashboard):** Set a weekly study-hours goal and track rolling Last 7 Days totals (today plus the 6 prior calendar days), a progress ring and goal bar, a subject breakdown chart (`Last 7 Days` / `All Time`), study streak, and weakest subject based on lowest average **Grasp**.
- **F6 — Alerts (Dynamic Reminders & Coach):** Live date-based neglect alerts (*"You haven’t studied <Subject> for <N> days. Time to revise it!"* — clearing as soon as that subject is logged today), weekly target gap alerts, and a deterministic local study coach suggestion.

## Standout Extras & Design Architecture
- **Symbolic Study Desk Entrance:** Minimalist, pure-coded inline SVG desk with an illuminated laptop display, glowing `StudySprint` wordmark, 31 rotating daily study thoughts, and customizable props (surface finish, overhead lamp lighting, book stack, clock, mug, plant, notebook).
- **Multi-Face Focus Timer & Live Status Bar:** Countdown and Stopwatch modes across 4 selectable faces (Digital, Analog, Melting Ice Cube SVG, Liquid Ring) synced to an always-on Top Live Status Bar that persists across refreshes and feeds elapsed time directly into **Capture**.
- **Launchpad:** 4-step guided daily sprint workflow (Briefing, Pick Focus, Timer Sprint, Rate & Save).
- **Countdown & FAQs:** Exam countdown tracker in the top status bar and an in-app **FAQs** accordion inside **Preferences**.
- **Responsive Liquid Glass UI:** Pure CSS translucent glass system with 9 light/dark studio wallpapers, `Inter` typography (`tabular-nums`), monochrome `Phosphor` icons, keyboard shortcuts (`N`, `L`, `/`, `Esc`), a single-row floating desktop Dock, and a two-tier **Double-Decker Dock** on mobile (`<640px`).

## Screenshots

### Study Desk Entrance
![Study Desk Entrance](docs/screenshots/study-desk.png)

### Command Centre Dashboard
![Command Centre Dashboard](docs/screenshots/command-centre.png)

### Archive History & Filters
![Archive History and Filters](docs/screenshots/archive.png)

### Timer — Melting Ice Cube
![Timer — Melting Ice Cube](docs/screenshots/timer-ice-cube.png)

## Local Run & Test Suite

Zero build step required. Serve the repository locally with Python:

```bash
python3 -m http.server 8000
```

- **App:** `http://localhost:8000/index.html`
- **Engine Test Suite (16 assertions):** `http://localhost:8000/tests.html`

> The app loads clean with zero forced fake records. Use **Preferences -> Goals & Data -> Load Sample Data** to populate sample sessions anytime.

## Architecture & File Map

- `index.html` — Semantic shell, Top Live Status Bar, **Command Centre**, **Archive**, **Timer**, Floating Dock (desktop single capsule / mobile Double-Decker stack), and modal sheets (**Capture**, **Library**, **Preferences** with **FAQs**, **Launchpad**).
- `styles.css` — Apple Liquid Glass tokens, 9 studio wallpapers with WCAG AA+ `light`/`dark` polarity, dual-edge specular rims, diagonal sheen, responsive breakpoints (`1440px` desktop to `375px` mobile with `0px` horizontal overflow), and reduced-motion / reduced-transparency guards.
- `engine.js` — Headless local-first state store, validation, versioned `localStorage` persistence, local `YYYY-MM-DD` rolling 7-day math (no UTC drift), KPI/chart aggregations, **Alerts**, local Study Coach, **Countdown**, active **Timer** state, and JSON/CSV exporters.
- `svg-assets.js` — Pure-coded inline SVGs for the customizable Study Desk entrance, Braun-style analog dial, and isometric translucent melting Ice Cube timer resting on a glass coaster.
- `app.js` — UI controller wiring rendering, 31 rotating daily study thoughts, live status bar syncing, keyboard shortcuts, Web Audio chime, and modal transitions.
- `tests.html` — Self-contained browser unit-test runner covering 16 engine assertions.

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `N` | Open **Capture** (log a new session) |
| `L` | Open **Launchpad** guided sprint |
| `/` | Jump to **Archive** and focus search |
| `Esc` | Close the top open modal sheet |

## Privacy & Local Storage

All data stays strictly inside the browser via `localStorage` (`studysprint_*` keys). Zero analytics, zero cookies, zero external API calls, and zero authentication. Export JSON or CSV backups anytime from **Preferences -> Goals & Data**.

## Tools, Libraries & AI Disclosure

- **Core Stack:** HTML5, CSS3, Vanilla JavaScript, Inline SVG, Web Audio API, and `localStorage` / `sessionStorage`.
- **Typography:** Google Fonts `Inter` (`font-variant-numeric: tabular-nums` for timers, hours, and KPIs).
- **Icons:** Phosphor Icons via jsDelivr (`@phosphor-icons/web@2.1.1`, Regular monochrome outline strokes using `currentColor`).
- **Local Tooling:** Python 3 `http.server` for local preview, macOS JavaScriptCore (`jsc`) syntax checking, and `tests.html` for automated engine assertions.
- **AI Assistance Disclosure:** StudySprint was designed, implemented, debugged, and documented with assistance from Google Antigravity / Gemini Helium and Gemini, with all final behavior, visuals, and submission contents reviewed by the author.
