# StudySprint — Engineering & Design Constitution

## 1. Core Engineering Discipline
- State brief assumptions before editing files, and touch only the files scoped to the active phase. (Rationale: surgical edits prevent regressions in already-verified modules.)
- Stack: modular vanilla `index.html`, `styles.css`, `engine.js`, `svg-assets.js`, and `app.js`. Zero backend, zero auth, zero API keys, zero build step.
- Security: Escape all user-entered strings via safe text nodes or an explicit HTML escaper before rendering. (Rationale: prevents XSS when users enter tags like `<script>` in subject or topic fields.)
- Date & Math Accuracy: Compute local `YYYY-MM-DD` strings without UTC shift. "This week" strictly equals the rolling last 7 days (today + 6 prior days). Round displayed hours cleanly to avoid floating-point artifacts.
- Uncertainty Rule: If a requirement is ambiguous or a verification check fails, flag it directly instead of silently working around it.

## 2. Single-Asset Policy
- Typography: Use ONLY `Inter` (Google Fonts) across all devices with `font-variant-numeric: tabular-nums` on timers, hours, and KPIs. (Rationale: guarantees identical Apple-clean legibility across Windows, Android, macOS, and iOS without font-license violations or jittering numbers.)
- Icons: Use ONLY `Phosphor Icons` (`@phosphor-icons/web` CDN) — `ph` outline for inactive states and `ph-fill` for active states.
- Visuals: 100% pure-coded inline SVGs for the customizable Study Desk entrance, Analog clock face, and Glacier Melting Ice timer.

## 3. Apple Liquid Glass & Contrast Standard
- Glass Surface Recipe: Translucent tinted surface + `backdrop-filter: blur(22px) saturate(180%)` + `1px` specular top rim (`inset 0 1px 0 rgba(255,255,255,0.55)`) + hairline border.
- Good vs. Bad Contrast (Contrastive Rule):
  - GOOD: Every one of the 9 studio wallpapers explicitly sets `data-polarity="light"` or `"dark"` with WCAG AA+ foreground tokens and a subtle backdrop scrim behind dense cards.
  - BAD: Translucent grey text over bright gradients, heavy muddy black box-shadows, neon rainbow glows, or purple SaaS templates.
- Dual-Layer Clarity: Pair Apple-style section names (`Pulse`, `Quick Log`, `Mastery Index`, `Course Kit`, `Chronicle`, `Focus Radar`, `Launchpad`, `Chrono`, `Horizon`, `Studio`) with concise functional subtitles (`Mastery Index · Confidence 1–5`) so every control is immediately self-explanatory.
- Clean Initial State: Load with zero forced fake records; provide a 1-click optional "Load Sample Data" button inside Studio Settings / header menu.

## 4. Motion Physics
- Use ease-out `cubic-bezier(0.23, 1, 0.32, 1)` for UI entrances (`250ms`) and faster exits (`150ms`). Reserve linear timing strictly for progress bars and spinners.
- Start popovers/sheets at `scale(0.95)` + opacity fade from their trigger origin and close along the same path.
- Keep high-frequency actions (typing, filtering, tab switches, tapping 1–5 mastery) instant.
- Animate strictly `transform` and `opacity`, and honor `prefers-reduced-motion`.

## 5. Responsive & Double-Decker Mobile Contract
- Enforce `0px` horizontal overflow at both `1440x900` (desktop) and `375x812` (mobile).
- Desktop Dock: Single centered floating Liquid Glass capsule with 7 slots (`Pulse`, `Quick Log`, `Chrono`, elevated center `🚀 Launchpad`, `Chronicle`, `Course Kit`, `Studio`).
- Mobile Dock (`<640px`): Double-Decker floating Liquid Glass stack — Top Deck (`40px`: `Chrono`, `Course Kit`, `Studio`) + `6px` gap + Base Deck (`50px`: `Pulse`, `Quick Log`, `🚀 Launchpad`, `Chronicle`). Apply `padding-bottom: 132px` on the main scroll container and minimum `44px` tap targets.
