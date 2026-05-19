# RoadMap — Consecration PWA

> **Agent instructions:** Work through tasks in order. As each task is completed, replace `- [ ]` with `- [x]`. Never skip ahead; complete each phase before starting the next. If a task produces an artefact (file, function, test), verify it exists and works before ticking it.

---

## Phase 0 — Project Skeleton

Establish the full directory structure and empty-but-valid placeholder files so every import path in later phases resolves without error.

- [x] Create `styles/` directory
- [x] Create `js/core/` directory
- [x] Create `js/plugins/` directory
- [x] Create `js/modes/` directory
- [x] Create `prayers/traditional/` directory
- [x] Create `prayers/contemporary/` directory
- [x] Create `prayers/lite/` directory
- [x] Create `prayers/joseph/` directory
- [x] Create `data/` directory
- [x] Create `icons/` directory
- [x] Create `index.html` — app shell with `<header>`, `<main id="root">`, `<nav>`, `<footer>` landmarks; `<link>` tags for all five CSS files; `<script type="module" src="js/app.js">`; `<link rel="manifest" href="manifest.json">`; `<meta name="theme-color">` and standard PWA meta tags
- [x] Create `manifest.json` — name "Consecration", short_name "Consecration", start_url "/", display "standalone", background_color "#ffffff", theme_color "#1a1a2e", icons array referencing icon-192.png, icon-512.png, maskable-512.png
- [x] Create `icons/icon-192.png` — 192×192 placeholder icon (simple cross or "C" monogram, deep navy on white)
- [x] Create `icons/icon-512.png` — 512×512 version of same icon
- [x] Create `icons/maskable-512.png` — 512×512 safe-zone maskable variant with generous padding

---

## Phase 1 — Core Modules

Build the four foundational modules that every plugin depends on. Each must be a pure ES module with no side effects on import.

### 1.1 `js/core/events.js` — Pub/Sub Event Bus

- [x] Export `on(event, handler)` — registers a handler; same handler registered twice is only called once
- [x] Export `off(event, handler)` — removes a specific handler
- [x] Export `emit(event, payload)` — calls all handlers registered for `event` with `payload`
- [x] Guard `emit` so a missing event name throws a descriptive error rather than silently failing
- [x] Verify: import events, call `on('test', fn)`, `emit('test', 42)`, confirm `fn` receives `42`, then `off` and re-emit confirms silence

### 1.2 `js/core/state.js` — localStorage State Manager

- [x] Namespace all keys under `consecration.*` — hard-code the prefix, never let callers pass raw keys
- [x] Export `get(key)` — reads from localStorage, JSON-parses, returns `null` if missing or unparseable
- [x] Export `set(key, value)` — JSON-serialises value, writes to localStorage, notifies subscribers
- [x] Export `subscribe(key, callback)` — stores handler; fires immediately with current value on registration, then on every subsequent `set`
- [x] Export `unsubscribe(key, callback)` — removes a subscription
- [x] Export `reset()` — removes every key whose name starts with `consecration.` (leaves other localStorage keys untouched)
- [x] Define and export a `KEYS` constant object mapping logical names to their full `consecration.*` strings: `MODE`, `START_DATE`, `COMPLETED_DAYS`, `STREAK`, `THEME`, `REMINDERS`, `REMINDER_TIME`
- [x] Verify: set a value, get it back, subscribe and observe the callback fires on the next set, reset and confirm key is gone

### 1.3 `js/core/plugin.js` — Plugin Registry & Lifecycle

- [x] Export `register(pluginModule)` — accepts an object with at minimum `{ name, init }` and adds it to an internal ordered list
- [x] Export `init(state, events)` — iterates the registered list in order, calls `await plugin.init(state, events)` on each, collects and surfaces any initialisation errors without aborting the rest
- [x] Export `destroy()` — iterates registered plugins in reverse, calls `await plugin.destroy()` if the method exists
- [x] Export `get(name)` — returns a registered plugin object by name, or `undefined`
- [x] Guard against double-registering the same plugin name (warn in console, skip duplicate)
- [x] Verify: register two stub plugins, call `init`, confirm both inits fire in order

### 1.4 `js/core/router.js` — Hash-Based Client-Side Router

- [x] Export `on(pattern, handler)` — registers a route handler; `pattern` is a string like `'/day/:n'` or `'/calendar'`
- [x] Export `navigate(hash)` — sets `window.location.hash` and fires matching route handler(s)
- [x] Parse named params from pattern (`:n` → `params.n`) and pass them to the handler
- [x] Listen to `window`'s `hashchange` event and resolve the new hash against registered patterns on every change
- [x] Resolve the initial hash on first call to `router.init()` so deep links work on page load
- [x] Export `init()` — attaches the hashchange listener and resolves the current hash
- [x] Routes to implement: `#/` (or empty hash) → today's reading; `#/day/:n` → specific day; `#/calendar` → calendar view; `#/settings` → settings; `#/catchup` → catch-up view
- [x] Verify: register a `/day/:n` route, navigate to `#/day/7`, confirm handler receives `{ n: '7' }`

### 1.5 `js/app.js` — Entry Point

- [x] Import `state`, `events` from core modules
- [x] Import `plugin` registry
- [x] Import `router`
- [x] Import all plugin modules (reader, theme, audio, streaks, catchup, reminders, install, liturgical, reftagger)
- [x] Import all mode modules (traditional, contemporary, lite, joseph)
- [x] Register all plugins and modes with `plugin.register()`
- [x] Call `plugin.init(state, events)` to boot the system
- [x] Call `router.init()` after plugins are initialised
- [x] Verify: load `index.html` in a browser, open DevTools console, confirm no import errors and all plugins log their init

---

## Phase 2 — Design System & Styles

All visual design lives in CSS. No inline styles in JavaScript unless unavoidable for dynamic values.

### 2.1 `styles/base.css` — Foundation

- [x] CSS custom properties on `:root`: colour tokens (`--color-bg`, `--color-surface`, `--color-text-primary`, `--color-text-secondary`, `--color-accent`, `--color-accent-hover`, `--color-border`), spacing scale (`--space-xs` through `--space-2xl`), type scale (`--text-sm`, `--text-base`, `--text-lg`, `--text-xl`, `--text-2xl`, `--text-3xl`), radius tokens (`--radius-sm`, `--radius-md`, `--radius-lg`), shadow tokens (`--shadow-sm`, `--shadow-md`)
- [x] Modern CSS reset: `*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0 }`
- [x] Body: set `font-family` to a system font stack (serif fallback for reading comfort), `line-height: 1.7`, `color: var(--color-text-primary)`, `background: var(--color-bg)`
- [x] Remove default list styles on `ul`, `ol` inside `.prose` only — preserve semantic list styling elsewhere
- [x] Anchor defaults: inherit colour, underline on hover/focus only
- [x] Focus-visible ring: `outline: 2px solid var(--color-accent); outline-offset: 3px` applied to `:focus-visible` globally; remove default outline for mouse users
- [x] Smooth scroll: `html { scroll-behavior: smooth }` wrapped in `@media (prefers-reduced-motion: no-preference)`
- [x] Responsive base font size: 16px at mobile, 17px at ≥768px, 18px at ≥1200px using `clamp()` or media queries

### 2.2 `styles/theme.css` — Light & Dark Palettes

- [x] Default light palette assigned to `:root` (and `[data-theme="light"]`): warm off-white background (`#faf8f5`), creamy surface, deep navy text, muted gold accent
- [x] Dark palette on `[data-theme="dark"]`: deep navy background (`#0f0f1a`), slightly lighter surface, soft warm-white text, same muted gold accent with adjusted luminosity
- [x] Both palettes must pass WCAG AA contrast (4.5:1 for body text, 3:1 for large text) — note contrast ratios in comments next to each colour pair
- [x] `@media (prefers-color-scheme: dark)` fallback for users with no explicit preference stored — applies dark palette to `:root` if `[data-theme]` attribute is absent
- [x] Transition on `background-color`, `color`, `border-color` when `data-theme` attribute changes: `transition: background-color 0.3s ease, color 0.3s ease` — wrapped in reduced-motion media query guard

### 2.3 `styles/animations.css` — Keyframes & Scroll-Reveal

- [x] `@keyframes fadeUp` — `from { opacity: 0; transform: translateY(16px) }` to `{ opacity: 1; transform: translateY(0) }`
- [x] `@keyframes fadeIn` — simple opacity 0→1
- [x] `.anim-enter` utility class — applies `fadeUp` with `animation-duration: 0.4s`, `animation-fill-mode: both`, `animation-timing-function: ease-out`
- [x] `.anim-visible` class — applied by IntersectionObserver; enables a CSS `transition` for opacity and transform on the element (initial state set by `.anim-scroll` class applied at render time)
- [x] `.anim-scroll` class — initial hidden state: `opacity: 0; transform: translateY(12px); transition: opacity 0.5s ease, transform 0.5s ease`
- [x] Wrap all animation/transition rules in `@media (prefers-reduced-motion: no-preference)` — outside this query, `.anim-enter`, `.anim-scroll`, `.anim-visible` show content immediately without motion

### 2.4 `styles/layout.css` — Page Skeleton

- [x] `<body>` as CSS grid or flex column: `header` at top, `main` grows to fill available space (`flex: 1` or `grid-row`), `footer` at bottom — full viewport height with `min-height: 100dvh`
- [x] `<header>`: fixed or sticky top, `backdrop-filter: blur(8px)` for frosted-glass effect over scrolling content, appropriate `z-index`, contains logo/title slot on left and icon button cluster on right
- [x] `<main>`: centered readable column, `max-width: 680px`, horizontal auto margins, `padding-inline: var(--space-md)` for mobile gutters
- [x] `<nav>` (day navigation): horizontal strip, previous/next day buttons on either side, current day indicator in the centre
- [x] `<footer>`: minimal, contains version or "Made with devotion" text; `padding: var(--space-sm)`
- [x] Responsive: ensure readable column stretches to full width on narrow viewports without horizontal overflow

### 2.5 `styles/components.css` — Reusable UI Elements

- [x] `.card` — white/surface background, `border-radius: var(--radius-md)`, `padding: var(--space-lg)`, `box-shadow: var(--shadow-sm)`, subtle border
- [x] `.btn` base — `display: inline-flex; align-items: center; gap: var(--space-xs)`, padding, `border-radius: var(--radius-sm)`, `cursor: pointer`, `font-size: var(--text-base)`, transition on background and box-shadow
- [x] `.btn--primary` — accent background, white text
- [x] `.btn--ghost` — transparent background, accent border, accent text
- [x] `.btn--icon` — square icon-only button, no visible border, accessible focus ring only; used for 🌞/🌛, 🔔/🔕, ⬇️
- [x] `.section-prayer`, `.section-scripture`, `.section-meditation`, `.section-litany` — distinct visual treatments per prayer file section type (e.g. scripture sections have a left border in accent colour)
- [x] `.prose` — long-form text styles: paragraph spacing, readable line-length cap, comfortable leading
- [x] `.badge` — small pill for streak count display
- [x] `.modal` + `.modal-overlay` — centred dialog, semi-opaque overlay, slide-up entrance animation
- [x] `.calendar-grid` — CSS grid calendar; 7 columns, day cells are square, completed days get a filled accent dot
- [x] `.nav-day` — prev/next navigation strip styles
- [x] `.progress-bar` — thin strip at top of header showing percentage progress through 33-day journey

---

## Phase 3 — Mode Plugins

Each mode plugin is a pure module. It does not render anything itself; it only declares its metadata and content paths.

### 3.1 Prayer File JSON Schema (`prayers/schema.json`)

- [x] Create `prayers/schema.json` as a JSON Schema (draft-07) document describing the exact structure of a daily prayer file: required fields `day` (integer 1–33), `title` (string), `theme` (string), `sections` (array), `catchupSummary` (string)
- [x] Schema covers each section type: `prayer` (requires `id`, `type`, `title`, `text`; optional `audioKey`), `scripture` (requires `id`, `type`, `reference`, `text`; optional `note`), `meditation` (requires `id`, `type`, `title`, `text`), `litany` (requires `id`, `type`, `title`, `items` array of strings)

### 3.2 `js/modes/traditional.js`

- [x] Export `name = 'mode:traditional'`
- [x] Export `label = 'Traditional (St. Louis de Montfort)'`
- [x] Export `totalDays = 33`
- [x] Export `prayerPath(day)` — returns `prayers/traditional/day-${String(day).padStart(2, '0')}.json`
- [x] Export `init(state, events)` — registers itself in a mode registry (a simple Map stored on the state or a module-level singleton); emits `mode:registered` with its name

### 3.3 `js/modes/contemporary.js`

- [x] Export `name = 'mode:contemporary'`
- [x] Export `label = 'Contemporary'`
- [x] Export `totalDays = 33`
- [x] Export `prayerPath(day)` — returns `prayers/contemporary/day-${String(day).padStart(2, '0')}.json`
- [x] Export `init(state, events)` — registers with mode registry

### 3.4 `js/modes/lite.js`

- [x] Export `name = 'mode:lite'`
- [x] Export `label = 'Lite'`
- [x] Export `totalDays = 33`
- [x] Export `prayerPath(day)` — returns `prayers/lite/day-${String(day).padStart(2, '0')}.json`
- [x] Export `init(state, events)` — registers with mode registry

### 3.5 `js/modes/joseph.js`

- [x] Export `name = 'mode:joseph'`
- [x] Export `label = 'St. Joseph'`
- [x] Export `totalDays = 33`
- [x] Export `prayerPath(day)` — returns `prayers/joseph/day-${String(day).padStart(2, '0')}.json`
- [x] Export `init(state, events)` — registers with mode registry

---

## Phase 4 — Prayer Content

All 132 daily prayer JSON files (4 modes × 33 days). Each file must validate against `prayers/schema.json`. Quality matters: content should be devotionally authentic, appropriately attributed, and varied across days.

### 4.1 Traditional Mode — `prayers/traditional/day-01.json` through `day-33.json`

St. Louis de Montfort's 33-day preparation is divided into four classical periods:

- [x] Days 01–12 — Period of self-knowledge and renunciation (knowledge of self, the world, the devil, sin): create all 12 day files, each with opening prayer, scripture passage, meditation, and closing prayer; supply `catchupSummary` (2–3 sentences)
- [x] Days 13–19 — Knowledge of Mary (7 days on Marian virtues and titles): create all 7 day files with appropriate sections
- [x] Days 20–26 — Knowledge of Jesus Christ (7 days on the Incarnation and mysteries of Christ): create all 7 day files
- [x] Days 27–33 — Consecration preparation and the Act of Consecration itself (day 33 = the Act): create all 7 day files; day-33 must include a full litany section for the Act of Consecration

### 4.2 Contemporary Mode — `prayers/contemporary/day-01.json` through `day-33.json`

Contemporary Marian Consecration (accessible modern language, references to Vatican II Mariology, *Lumen Gentium* chapter 8 themes):

- [x] Days 01–11 — Foundation weeks: modern language reflection on Mary's role; create all 11 day files
- [x] Days 12–22 — Growing in Marian devotion: scriptural focus with contemporary reflections; create all 11 day files
- [x] Days 23–33 — Consecration culmination: journaling prompts alongside prayers; create all 11 day files; day-33 includes Act of Consecration in contemporary language

### 4.3 Lite Mode — `prayers/lite/day-01.json` through `day-33.json`

Abbreviated daily commitment — one core prayer, one scripture, one brief reflection (suitable for busy schedules or beginners):

- [x] Days 01–11 — Shorter readings (each file ≤3 sections, no litany type); create all 11 day files
- [x] Days 12–22 — Continue pattern; create all 11 day files
- [x] Days 23–33 — Abbreviated conclusion; create all 11 day files; day-33 = short Act of Consecration

### 4.4 St. Joseph Mode — `prayers/joseph/day-01.json` through `day-33.json`

Consecration to St. Joseph (33-day preparation, e.g. inspired by Fr. Donald Calloway's *Consecration to St. Joseph*):

- [x] Days 01–07 — Week 1: St. Joseph the man (his nature, virtues, titles); create all 7 day files
- [x] Days 08–14 — Week 2: St. Joseph the husband of Mary (the Holy Family); create all 7 day files
- [x] Days 15–21 — Week 3: St. Joseph the foster-father of Jesus (his role in salvation history); create all 7 day files
- [x] Days 22–28 — Week 4: St. Joseph and the Church (patron of the Universal Church); create all 7 day files
- [x] Days 29–33 — Final preparation and Act of Consecration to St. Joseph: create all 5 day files; day-33 includes full Act of Consecration to St. Joseph

---

## Phase 5 — Core UI Plugins

The reader and theme plugins form the visible skeleton of the app.

### 5.1 `js/plugins/theme.js`

- [x] On `init`: read `state.get(KEYS.THEME)`; if absent check `window.matchMedia('(prefers-color-scheme: dark)').matches`; set `document.documentElement.dataset.theme` accordingly
- [x] Render a `<button class="btn--icon" aria-label="Switch to dark mode">🌞</button>` (or 🌛 if currently dark) into the header's button cluster
- [x] On button click: toggle `data-theme`, update `aria-label` to reflect the new state, call `state.set(KEYS.THEME, newTheme)`
- [x] Subscribe to `window.matchMedia` change events — if user has no explicit preference stored, follow system changes automatically
- [x] Export `destroy()` — removes the button from the DOM

### 5.2 `js/plugins/reader.js` — Main Reading View

- [x] On `init`: register router routes `#/` and `#/day/:n`; subscribe to `state.get(KEYS.MODE)` and re-render when mode changes
- [x] `computeCurrentDay(startDate, completedDays)` — derive which day number to show: if `startDate` is null, show onboarding; otherwise return `Math.min(33, daysSince(startDate) + 1)`
- [x] `fetchDay(mode, dayNumber)` — look up the active mode plugin, call `prayerPath(dayNumber)`, `fetch()` the JSON, parse and return; cache the parsed result in a module-level Map to avoid re-fetching same day
- [x] `renderDay(dayData)` — clear `#root`, write `<article>` with `role="article"`, render each section via its own render function; add `.anim-enter` class to each rendered section element
- [x] `renderSectionPrayer(section)` — heading + paragraph with `.section-prayer` class
- [x] `renderSectionScripture(section)` — heading + blockquote with reference, `.section-scripture` class, left-border accent
- [x] `renderSectionMeditation(section)` — heading + prose paragraph with `.section-meditation` class
- [x] `renderSectionLitany(section)` — heading + `<ul>` list of items with `.section-litany` class
- [x] After all sections are rendered: emit `events.emit('reader:rendered', { day: dayData.day })`
- [x] Render day navigation strip (`<nav aria-label="Day navigation">`) with "← Previous" and "Next →" buttons disabled appropriately at day 1 and day 33; update `window.location.hash` on click
- [x] Render "Complete Day" button below content — disabled if today is already in `completedDays`; on click: `events.emit('day:complete', { day, date: new Date().toISOString() })`; update button to disabled/completed state
- [x] Render progress bar in header: `(completedDays.length / 33) * 100` percent filled
- [x] Set up `IntersectionObserver` after render: add `.anim-scroll` to all section elements; observer adds `.anim-visible` when each enters the viewport; disconnect observer when route changes
- [x] Onboarding view (when no `startDate`): render a "Begin your Consecration" card with mode selector and "Start Today" button; on click set `state.set(KEYS.START_DATE, new Date().toISOString().slice(0, 10))` and navigate to `#/`
- [x] Handle fetch errors gracefully: if a prayer file fails to load, render a friendly error card with a retry button
- [x] Export `destroy()` — disconnects IntersectionObserver, removes DOM content from `#root`

---

## Phase 6 — Feature Plugins

### 6.1 `js/plugins/streaks.js`

- [x] On `init`: render streak counter `<span class="badge">` into header; populate from `state.get(KEYS.STREAK)` or `0`
- [x] Listen for `day:complete` event: get current `completedDays` array; append today's ISO date string if not already present; recompute streak (count consecutive days from today backwards in `completedDays`); call `state.set(KEYS.STREAK, newStreak)` and `state.set(KEYS.COMPLETED_DAYS, updatedArray)`
- [x] Update the badge text whenever streak state changes
- [x] Register route `#/calendar` — render a monthly calendar grid for the current calendar month; completed days shown with a filled circle in accent colour; `role="grid"`, `role="gridcell"`, `aria-label="Day N, completed"` / `"Day N"` per cell; keyboard navigation between cells with arrow keys
- [x] Calendar view: include a "Back" link to `#/`

### 6.2 `js/plugins/audio.js`

- [x] On `reader:rendered` event: for each section element in `#root` that has a `data-audio-key` attribute, append a `<button class="btn--ghost btn--audio" aria-label="Play narration">▶ Listen</button>`
- [x] On play button click: create `SpeechSynthesisUtterance` from the section's text content; start `window.speechSynthesis.speak(utterance)`; update button to "⏸ Pause" with `aria-label="Pause narration"`; set `aria-live="polite"` region text to "Narration playing"
- [x] On pause: `window.speechSynthesis.pause()`; update button back to "▶ Listen"
- [x] On utterance `onend`: reset button state; update aria-live region to "Narration complete"
- [x] Guard for browsers where `window.speechSynthesis` is undefined — hide all audio buttons gracefully with no console errors
- [x] Stop any active speech when the route changes (`router` emits a route change or `reader:rendered` fires again)
- [x] Export `destroy()` — cancel any active speech synthesis

### 6.3 `js/plugins/catchup.js`

- [x] On `init`: compare `new Date()` against `startDate` + `completedDays`; compute `missedDays` (days that should be completed by now but are not in `completedDays`)
- [x] If `missedDays.length > 0`: render a non-intrusive banner/notification in the header area with text "You're N day(s) behind — Catch up" linking to `#/catchup`
- [x] Register route `#/catchup`: for each missed day, `fetchDay(mode, dayNumber)` and render its `catchupSummary` in a `.card`; show day number, title, and summary
- [x] "Mark all as caught up" button — adds all missed day dates to `completedDays` (without re-computing streak) and navigates back to `#/`
- [x] "Dismiss" button — hides the banner for the current session (not persisted); does not modify `completedDays`
- [x] Re-run catch-up check whenever `day:complete` fires

### 6.4 `js/plugins/reminders.js`

- [x] On `init`: read `state.get(KEYS.REMINDERS)`; render `<button class="btn--icon" aria-label="Enable daily reminders">🔕</button>` into header (or 🔔 if already active)
- [x] On 🔕 click (enabling): call `Notifications.requestPermission()`; on `'granted'`: set `state.set(KEYS.REMINDERS, true)`, set default `reminderTime` to `'08:00'`, message service worker with `{ type: 'SCHEDULE_REMINDER', time: reminderTime }`, update button to 🔔
- [x] On 🔔 click (disabling): `state.set(KEYS.REMINDERS, false)`, message service worker with `{ type: 'CANCEL_REMINDER' }`, update button to 🔕
- [x] If `Notification.permission === 'denied'` or `'unsupported'`: hide the button entirely
- [x] Service worker side (in `sw.js`): handle `message` event for `SCHEDULE_REMINDER` — use `setTimeout` loop (or Periodic Background Sync if available) to call `self.registration.showNotification('Consecration', { body: 'Your daily reading is waiting.' })` at the scheduled time; handle `CANCEL_REMINDER` by clearing the timer
- [x] Export `destroy()` — removes the button

### 6.5 `js/plugins/install.js`

- [x] Listen for `window`'s `beforeinstallprompt` event in `init`; store the deferred prompt; render `<button class="btn--icon" aria-label="Install app">⬇️</button>` into header
- [x] On button click: call `deferredPrompt.prompt()`, await `deferredPrompt.userChoice`; hide button regardless of outcome
- [x] Listen for `appinstalled` event — hide the button if already installed
- [x] If `beforeinstallprompt` never fires (iOS, already installed, etc.): button is never rendered
- [x] Export `destroy()` — removes the button if present

### 6.6 `js/plugins/liturgical.js`

- [x] On `init`: `fetch('data/liturgical-calendar.json')` and parse into a module-level array
- [x] Export `getSuggestedStartDates(windowDays = 60)` — for each feast in the calendar data, back-calculate a start date (`feastDate − 33 days`) for dates within the next `windowDays`; return array of `{ feastName, feastDate, startDate }` sorted by `startDate` ascending
- [x] Register as a contributor to the settings view: listen for `route:settings` event (emitted by router when `#/settings` is matched); render a "Suggested Start Dates" section inside `#root` with the list of upcoming suggestions; each row shows formatted start date and "to finish on [Feast], [date]"
- [x] Handle the case where no feasts fall in the window: show "No feast days in the next 60 days"
- [x] Export `destroy()` — no DOM cleanup needed (settings view is ephemeral)

### 6.7 `js/plugins/reftagger.js`

- [x] On `reader:rendered` event: check if `<script id="reftagger-script">` already exists in `<head>`; if so, call `window.refTagger && window.refTagger.tag()` to re-scan the DOM
- [x] If the script doesn't exist: create `<script id="reftagger-script" async src="https://api.reftagger.com/v2/RefTagger.js">` and append to `<head>` — the script self-initialises on load
- [x] Set `window.refTagger = { settings: { bibleVersion: 'RSVCE', tooltips: true } }` before the script loads so Reftagger picks up the configuration
- [x] If the `fetch` or script load fails (offline), fail silently — Bible references remain as plain text

---

## Phase 7 — Service Worker & PWA Infrastructure

### 7.1 `sw.js` — Service Worker

- [x] Define `CACHE_VERSION` constant (e.g. `'v1'`) and `SHELL_CACHE` / `CONTENT_CACHE` / `DATA_CACHE` cache names constructed from it
- [x] `install` event: pre-cache app shell assets — `index.html`, all five CSS files, all `js/**` files, `manifest.json`, all three icons; call `skipWaiting()`
- [x] `activate` event: delete old caches whose names don't match current version strings; call `clients.claim()`
- [x] `fetch` handler — app shell assets (`index.html`, `*.css`, `js/**`): cache-first strategy
- [x] `fetch` handler — prayer JSON (`prayers/**`): network-first, fall back to cache
- [x] `fetch` handler — `data/liturgical-calendar.json`: cache-first, stale-while-revalidate (update cache in background)
- [x] `fetch` handler — icons and manifest: cache-first
- [x] `fetch` handler — external scripts (Reftagger CDN): network-only, no caching, fail silently if offline
- [x] `message` handler: receive `SCHEDULE_REMINDER` / `CANCEL_REMINDER` from the reminders plugin; implement a timer-based daily notification as described in Phase 6.4
- [x] Register service worker in `index.html` via an inline `<script>`: `if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js')`

### 7.2 `manifest.json` — Verification

- [x] Confirm manifest is valid JSON, all icon paths resolve, `start_url` is `/`, `display` is `standalone`
- [x] Add `"scope": "/"` and `"lang": "en"` fields
- [x] Add `"description"` field with a one-sentence app description
- [x] Add `"categories": ["lifestyle", "education"]`

---

## Phase 8 — Settings View

The settings view is rendered by the router into `#root`; multiple plugins contribute sections to it.

- [x] Router `#/settings` handler in `reader.js` (or a dedicated `settings.js` plugin): clear `#root`, render a `<main>` with `<h1>Settings</h1>`
- [x] Mode selection section: render a `<fieldset>` with `<legend>Consecration Mode</legend>` and a `<label>`/`<input type="radio">` for each registered mode; current mode pre-selected; on change: `state.set(KEYS.MODE, newModeId)`, emit `mode:changed`; navigate back to `#/`
- [x] Reminder time section (only rendered if `KEYS.REMINDERS` is true): `<input type="time">` pre-populated with `reminderTime`; on change: update `state.set(KEYS.REMINDER_TIME, value)`, message service worker with updated schedule
- [x] Reset progress section: "Reset all progress" button — show a confirmation modal first; on confirm: `state.reset()`, navigate to `#/` (onboarding will show)
- [x] Liturgical plugin contributes its "Suggested Start Dates" section here (Phase 6.6)
- [x] "Back" link to `#/`

---

## Phase 9 — Data

### 9.1 `data/liturgical-calendar.json`

- [x] Create `data/liturgical-calendar.json` with at minimum these entries (all fixed dates): Annunciation (Mar 25), Visitation (May 31), Assumption (Aug 15), Birth of Mary (Sep 8), Our Lady of the Rosary (Oct 7), Presentation of Mary (Nov 21), Immaculate Conception (Dec 8), Our Lady of Guadalupe (Dec 12), Solemnity of Mary (Jan 1), Our Lady of Lourdes (Feb 11), St. Joseph (Mar 19), St. Joseph the Worker (May 1)
- [x] Each entry: `{ "feast": "<name>", "month": <1-12>, "day": <1-31> }` — no year field; liturgical.js computes dates for the rolling window dynamically
- [x] Verify: load the file, call `getSuggestedStartDates(365)` and confirm it returns correct start dates (feastDate - 33 days) with no off-by-one errors

---

## Phase 10 — Accessibility Hardening

- [x] Run a full audit with a screen reader (or simulate with `aria-*` inspection in DevTools Accessibility tree): confirm all buttons have meaningful `aria-label`, all headings are in correct hierarchy (`h1 → h2 → h3`), no skipped heading levels
- [x] Keyboard navigation audit: tab through every interactive element on every route; confirm logical tab order, no focus traps except inside modals, modals return focus to trigger on close
- [x] Calendar grid keyboard: arrow keys move between cells, Enter/Space selects, focus management correct after navigation
- [x] Day navigation buttons: `aria-label="Previous day"` / `"Next day"` (not just icon text)
- [x] "Complete Day" button: `aria-pressed` or `aria-disabled` reflects current state
- [x] Audio controls: `aria-label` updates dynamically ("Play narration" ↔ "Pause narration"); `aria-live="polite"` region in `#root` announces playback status
- [x] Progress bar: `<progress value="12" max="33" aria-label="Day 12 of 33">` or equivalent ARIA
- [x] Confirm `prefers-reduced-motion` disables all CSS animations and transitions — test by enabling the OS/browser setting
- [x] Verify WCAG AA contrast in light and dark themes for all text/background combinations (use browser DevTools contrast checker or axe-core)
- [x] No content conveyed by colour alone: streak counter, completed day indicators, and catch-up banners all have text labels not just colour
- [x] Add `<meta name="viewport" content="width=device-width, initial-scale=1">` in `index.html` if not already present (required for accessible mobile zoom)

---

## Phase 11 — Cross-Browser & Device Testing

- [x] Test in Chrome/Chromium: all routes, all plugins, install prompt, service worker caching, offline mode
- [x] Test in Firefox: ES module imports, SpeechSynthesis API (may behave differently), hash routing, service worker
- [x] Test in Safari/WebKit: SpeechSynthesis (different voice availability), PWA add-to-home-screen on iOS, LocalStorage persistence
- [x] Test on a mobile device (or DevTools mobile emulation): touch targets ≥44×44px, no horizontal scroll, font sizes readable without zoom
- [x] Offline test: load app, kill network, reload — confirm prayer content for already-visited days loads from cache; confirm unvisited days show the friendly error card with retry
- [x] Confirm service worker updates correctly: change `CACHE_VERSION`, reload, confirm stale assets are replaced and old caches deleted

---

## Phase 12 — Performance & Quality

- [x] Run Lighthouse audit (PWA, Performance, Accessibility, Best Practices): target ≥90 on all categories
- [x] Confirm First Contentful Paint < 1.5s on a simulated 3G connection (Lighthouse throttling)
- [x] Confirm no console errors or warnings on any route in any browser
- [x] Confirm no CORS errors for prayer JSON fetches (static hosting serves with correct headers)
- [x] Confirm all 132 prayer JSON files are well-formed and validate against `prayers/schema.json`
- [x] Confirm all CSS custom properties have fallback values where the property may be unsupported
- [x] Confirm no unhandled promise rejections anywhere in the plugin lifecycle
- [x] Audit bundle size: since there is no bundler, this is simply a check that no large files were accidentally added (images, fonts, etc. not part of the design)

---

## Phase 13 — Final Polish

- [x] Review the design end-to-end in both light and dark themes on desktop and mobile; adjust spacing, typography, or colour values for visual harmony
- [x] Ensure the header icon cluster (🌞/🌛, 🔔/🔕, ⬇️, streak badge) does not overflow on narrow viewports — use `gap` and `flex-wrap` or hide less critical icons behind a menu on very small screens
- [x] Confirm smooth transitions between routes: `#root` content replaces cleanly without flicker; consider a short fade-out/in (guarded by reduced-motion)
- [x] Review all `catchupSummary` fields across all 132 prayer files for quality and brevity (2–4 sentences each)
- [x] Review day-33 files for all four modes: ensure the Act of Consecration section is present, complete, and liturgically appropriate
- [x] Add a `<title>` tag that updates dynamically: "Consecration — Day N" when on a day view, "Consecration" otherwise
- [x] Ensure the `<meta name="description">` in `index.html` describes the app accurately for search and share previews

---

## Phase 14 — Deployment Readiness

- [x] Confirm all file paths in `sw.js` pre-cache list are accurate and match actual file names (case-sensitive)
- [x] Confirm `manifest.json` icon paths are correct and icons are present
- [x] Confirm `start_url: "/"` will be served as `index.html` on the target static host (Netlify, GitHub Pages, Cloudflare Pages etc. all do this by default)
- [x] Ensure no absolute paths that include `localhost` or development-only URLs in any source file
- [x] Write or update `README.md` with: a one-paragraph description, the technology stack, how to run locally (just `npx serve .` or any static file server), and a note on contributing prayer content
- [x] Commit all files with a clean git history on the development branch
- [x] Push to `origin` and confirm the remote branch is up to date

---

## Completion Checklist

- [x] All 14 phases above are fully ticked
- [x] Lighthouse scores ≥90 on all four categories
- [x] All 132 prayer JSON files present and valid
- [x] App installs as a PWA and functions fully offline
- [x] All four modes navigable and rendering correctly
- [x] Screen reader audit passed (all interactive elements reachable and labelled)
- [x] Dark and light themes both render without WCAG contrast failures
