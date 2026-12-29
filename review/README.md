# Consecration · The Fiat Edition

**Development review · 29 December 2026**

All twelve independent critics scored this edition at least 9/10 on desktop and mobile. The four approved changes are implemented on the development branch. Deployment remains a separate decision.

[Calendar evidence](calendar.md) · [110 Scripture comparisons](scripture.md) · [Devotional sources and permissions](sources.md)

![Desktop welcome with pathway guidance and word count](welcome.png)

| Choosing a date | The journey |
|---|---|
| ![The regional calendar and the Annunciation](planner.png) | ![The Traditional journey on a phone](journey.png) |

| Quiet reading | Consecration Day |
|---|---|
| ![The opening reading in quiet mode](quiet.png) | ![The following day's Act in dark mode](act.png) |

## A · Making the Act

Traditional Day 33 concludes twelve days of preparation and three weeks of reflection. Its meditation now connects this preparation with the renewal of baptismal promises. The guide presents the Act in advance and opens a separate celebration the following day. This schedule is an editorial choice informed by [True Devotion §§227–231](https://montfort.org.uk/Writings/TD.php). Contemporary, Lite and St Joseph retain the Act on Day 33.

A reader can print the Act on its own, with optional blank signature and date lines. There is no signature collection. Recording the occasion is voluntary and independent of reading progress. A saved date can be removed. On the first anniversary the app offers a new journey without starting one automatically. A 29 February anniversary falls on 28 February in a non-leap year.

## B · Choosing the date

| Pathway | Start | Make the Act |
|---|---|---|
| Traditional | 3 March 2027 | 5 April, after Day 33 |
| Contemporary and Lite | 4 March 2027 | 5 April, on Day 33 |
| St Joseph | 15 February 2027 | 19 March, on Day 33 |

These examples use the England and Wales calendar, including the transferred Annunciation. Nine dates were verified for 2027. The app offers twelve fixed anniversaries separately. A reader can also enter a start date directly. Choosing a calendar does not alter an existing journey.

## C · Checking the readings

The [Scripture register](scripture.md) distinguishes 96 continuous readings, four selections and ten excerpts. Corrections to the headings on Traditional Day 28, Contemporary Day 2 and Lite Day 32 identify the verses actually present. No Scripture wording has changed.

The [devotional review](sources.md) covers the Traditional readings, all ten shared prayers or directions and the four Acts. Source notes distinguish extracts, composites, adaptations and editorial reflections. Among the corrections are the references to baptismal renewal on Day 31 and the freedom of the children of God on Day 32. The English edition used for comparison does not necessarily identify the edition originally used in the app.

## D · Returning to prayer

Each pathway now describes its purpose before the reader begins. St Joseph has its own introduction. Previous reflections are optional. Reading a summary and concluding a day’s prayer have separate controls and records. The invitation at the end of the Act asks what small act of love might give expression to the reader’s consecration today.

## Decisions before publication

- **Traditional Days 15–16.** The existing English passages match or closely follow a translation whose [publisher requires permission](https://www.montfort.org.uk/Writings/MontWork.php). Retain them pending evidence of reuse permission or separately approve original meditations. No replacement has been applied.
- **Translations and other devotional material.** Confirm the edition and applicable permissions for downloadable Scripture, translated hymns, readings and Acts. The [register](scripture.md) identifies the evidence for each comparison. Short matches can occur in several editions. No licence has been inferred from a match.
- **St Joseph Day 30.** The meditation says “tomorrow” although the Act is scheduled for Day 33. Proposed correction, pending approval, is “when you make your Act of Consecration on Day 33”. The app’s planner and Days 32–33 follow the Day 33 timetable.
- **Deployment.** The editorial and usability scores below do not establish distribution rights, ecclesiastical approval or accessibility certification. Review the outstanding decisions before any release.

## Independent reviews

| Critic | Baseline desktop / mobile | Latest desktop / mobile | Evidence |
|---|---|---|---|
| Spiritual direction | 6 / 5 | 9.5 / 9.5 | Preparation, dated preview and quiet celebration |
| Marian theology | 6 / 6 | 9 / 9 | Preparation sequence, baptismal focus and pathway dates |
| Devotional scholarship | 5 / 5 | 9 / 9 | Distinct source notes and full Scripture register |
| Pastoral psychology | 5 / 5 | 9 / 9 | Voluntary date, previous reflections and separate summary records |
| Sacred art | 6 / 5 | 9.5 / 9 | Framed Act, Marian seal and reading hierarchy |
| Liturgical typography | 6 / 5 | 9 / 9 | Expandable sources, one-page Traditional Act on A4 and US Letter |
| First-time pilgrim | 6 / 6 | 9.5 / 9 | Four pathways and regional scheduling |
| Returning pilgrim | 4 / 4 | 9 / 9 | Restored position and leap-day renewal with an archive |
| Mobile experience | 6 / 5 | 9 / 9 | Narrow portrait and landscape layouts |
| Accessibility | 6 / 5 | 9 / 9 | Keyboard selection, date removal and 200% reader text |
| PWA reliability | 5 / 5 | 9 / 9 | 168 cached entries, all 132 days and source notes offline |
| Architecture | 5 / 5 | 9 / 9 | Storage denial, migration, isolated journeys and stale tabs |

After individual reviews, the interface was refined to retain the selected feast on the scheduled screen, place the preparation instruction above the Act and ensure Undo appears and receives focus only after completion.

## Reproducing the checks

Run from the repository root with Node 22 or later, Python 3.11 or later, jsonschema and Playwright with Chromium installed. Set CHROMIUM to a browser executable if using a system installation.

```sh
python tests/validate.py
TZ=Europe/London node tests/dates.mjs
python tests/browser.py
```

Chromium viewports cover 320×568, 360×800, 390×844, 412×915, 430×932, 768×1024, 1366×768 and 1920×1080. At 412 and 1366 the suite renders each day of every pathway after the server stops. It also tests date selection, voluntary records, printing controls, anniversary and removal. The corpus validator checks 132 days, 410 sections, 110 Scripture comparisons and ten shared prayers.

Physical installation, TalkBack, VoiceOver, Safari, native browser zoom and OS notification delivery remain unverified. Reminders require the app to remain open and the browser to run timers. Logos is opt-in and requires connectivity. Old date-only history cannot identify out-of-order readings or distinguish a summary from a completed reading. Migration maps dates relative to the saved start and retains the original list.
