# Consecration

**[consecration.live](https://consecration.live)**

A guided 33-day prayer companion with Marian and St Joseph pathways. Built with vanilla JavaScript modules and no build step.

Read the [Fiat Edition review](review/README.md), [calendar notes](review/calendar.md), [Douay–Rheims reading register](review/scripture.md) and [devotional sources](review/sources.md). All 110 daily Scripture readings use the public-domain [Douay–Rheims American Edition (1899)](https://ebible.org/details.php?id=engDRA), courtesy of eBible.org. Other devotional sources remain under review.

## Features

- **Four pathways** — Traditional, Contemporary, Lite and St Joseph. The planner offers custom dates, fixed anniversaries and verified England and Wales observances for 2027.
- **Daily reader** — adjustable text and spacing, dark theme, quiet reading, source notes and a section index.
- **Journey** — previous reflections, saved reading positions, optional counts and separate records for each pathway. Summary reading is distinct from completing a day.
- **Consecration** — the Traditional Act follows 33 days of preparation. The other pathways include the Act on Day 33. Print the Act with optional signature lines and choose whether to save its date on this device.
- **Offline library** — wait for the ready message in Menu before disconnecting. Install through the browser or the in-app option where supported. Clearing browser data may remove saved journeys and offline content.
- **Optional extras** — daily reminders require an open app, notification permission and running browser timers. Enable Bible references in Settings to open the cited passages offline.

---

## Technology stack

| Layer | Choice |
|---|---|
| Language | Vanilla JavaScript (ES modules, no transpilation) |
| Styling | Plain CSS with custom properties |
| State | `localStorage` with a namespaced state module |
| Routing | Hash-based client-side router |
| Offline | Service Worker (Cache API) |
| Notifications | In-page timer and service worker notifications |
| Speech | Web Speech API (`SpeechSynthesis`) |
| Bible refs | Local Douay–Rheims passages in data/inline.json |
| Icons | Static PNG (192 × 192, 512 × 512, maskable 512 × 512) |

---

## Running locally

No build step required. Serve the project root with any static file server:

```bash
npx serve .
```

Then open `http://localhost:3000` in your browser.

Alternatively, use Python's built-in server:

```bash
python3 -m http.server 3000
```

> **Note:** The service worker requires HTTPS or `localhost`. Most static servers on `localhost` work out of the box.

---

## Prayer content

Prayer files live under `prayers/<mode>/day-NN.json` and conform to the schema in `prayers/schema.json`. There are 132 files in total (4 modes × 33 days).

To contribute or correct prayer content, edit the relevant JSON file and open a pull request. Each file requires:

- `day` — integer 1–33
- `title` — day title string
- `theme` — one-sentence theme
- `sections` — array of `prayer`, `scripture`, `meditation`, or `litany` objects
- `catchupSummary` — 2–4 sentence summary for the catch-up view

See `prayers/schema.json` for the full JSON Schema (draft-07).

---

## Deployment

The app is a static site with no server-side logic. Serve at the origin root over HTTPS. Version the service worker with each release, then verify the library in a fresh offline tab. See the [review](review/) for tests and outstanding permissions.
