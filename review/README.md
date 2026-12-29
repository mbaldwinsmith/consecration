# Consecration · The Fiat Edition

**For review · 29 December 2026**
The preview uses the existing devotional texts. No day, shared prayer or calendar data file has been edited. The changes below are proposals. Approval of an editorial item does not authorise deployment.

![Desktop welcome and pathway selection](welcome.png)

| Journey | Quiet reading | Traditional Act |
|---|---|---|
| ![Journey in dark mode](journey.png) | ![Quiet reader in dark mode](quiet.png) | ![The Act in dark mode](act.png) |

## A · Finish the preparation and make the Act

[Traditional Day 33](../prayers/traditional/day-33.json) currently describes twelve days followed by twelve more, places the Act on the thirty-third day and then directs the reader to recite it tomorrow. The summary also says tomorrow. [True Devotion §§227–231](https://montfort.org.uk/Writings/TD.php) describes at least twelve days followed by three weeks. The app's following-day celebration is a scheduling choice.

**Proposed Traditional title** — The final day of preparation

**Proposed replacement for the first paragraph of the second meditation**

> We have spent twelve days turning away from the spirit of the world, and three weeks seeking to know ourselves, Mary and Jesus Christ. Tomorrow we shall offer ourselves to Jesus through Mary, renewing the promises of our baptism.

**Proposed closing instruction and matching end of the summary**

> Tomorrow, pray the Act of Consecration to Jesus through Mary. If you wish, sign and date a copy to keep.

Keep the existing Act available on Day 33 for preparation. On the following day, open a distinct Consecration Day view with the same Act, a return to preparation, optional date and signature lines for printing, and a voluntary record of the occasion. Never infer that a user has made the Act from a button recording a reading. Keep names and signatures off the server. Offer renewal after one year without automatically starting a journey.

The other three paths already place their Acts on Day 33. Preserve that timing and their own texts. Do not insert a Marian prayer into the St Joseph pathway.

## B · Set the date

The current branch retains the existing 33-day subtraction, labels fixed dates and accepts a custom start. Please approve the following change before relying on feast scheduling.

| Pathway | Proposed calculation | Example for 5 April 2027 |
|---|---|---|
| Traditional | Start 33 days before the Act | 3 March through 4 April, Act on 5 April |
| Contemporary and Lite | Start 32 days before the Act | 4 March through 5 April, Act on Day 33 |
| St Joseph | Start 32 days before the Act | Use the same inclusive calculation for a Joseph feast |

Offer an explicit England and Wales calendar alongside fixed anniversaries and custom dates. Use only verified transfers for each year. The [2027 diocesan calendar for England and Wales](https://www.liturgyoffice.org.uk/Calendar/2027/Apr.shtml) places the Annunciation on Monday 5 April. Do not assume a local calendar from the reader's location. Preserve existing saved dates when a calendar is updated.

## C · Distinguish sources from adaptations

Approve a source-by-source attribution pass. Keep prayer wording intact. Identify editorial meditations, adapted Acts, abridgements and extracts separately. Use “Meditation on …” and “See …” for thematic connections. Do not present these references as proof that the text is verbatim.

| Traditional day | Proposed thematic references in [True Devotion](https://montfort.org.uk/Writings/TD.php) |
|---|---|
| 22 | §§32–33, Mary and the members of Christ |
| 23 | §36, the Holy Spirit and Mary |
| 25 | §§257–265, interior practice |
| 31 | §§126–130, baptismal promises |
| 32 | §§169–170, freedom of spirit |
| 33 | §§227–231 and §121, preparation and self-giving |

Check the other six Montfort selections, the Imitation of Christ extracts and the shared prayers against identified editions. Record unresolved provenance explicitly. For all 110 Scripture sections, check the actual wording, passage boundaries, translation, numbering and permissions. For example, label the line in Lite Day 1 as an excerpt from [Luke 1:38](https://bible.usccb.org/bible/luke/1), and Lite Day 31 as part of Psalm 46:10 with a numbering note where the edition uses [46:11](https://bible.usccb.org/bible/psalms/46). These links support comparison only. They do not identify the translations used by the app. Return uncertain replacements for a separate decision.

## D · Welcome and return

Proposed introduction for the Marian paths

> Over thirty-three days, prepare to give yourself to Jesus through Mary. Choose a path and a starting date, or return to the day you have reached.

Proposed introduction for St Joseph

> Spend thirty-three days in the company of St Joseph, reflecting on his life and preparing to entrust yourself to his care.

| Pathway | Proposed explanation |
|---|---|
| Traditional | Follow the four stages of St Louis de Montfort’s preparation, with readings, hymns and litanies. |
| Contemporary | Pray with Scripture and explore Mary’s place in the life of Christ through reflection and journalling. |
| Lite | A short prayer, a few lines of Scripture and a moment to reflect. |
| St Joseph | Explore the life of St Joseph through Scripture, meditation and prayer. |

Proposed labels replace “Catch up” with “Previous reflections” and “Complete Day” with “Conclude today's prayer”. Keep summaries optional and separate from full readings. Proposed sentence after the Act, subject to approval, “What small act of love could give expression to your consecration today?”

## Evidence and limits

| Independent critic | Baseline desktop / mobile | Latest desktop / mobile | Observation |
|---|---|---|---|
| Spiritual direction | 6 / 5 | 9 / 9 | Quiet reading, direct access to the Act and separate closing instruction |
| Marian theology | 6 / 6 | 7 / 7 | Conflicting directions and feast arithmetic await A and B |
| Devotional scholarship | 5 / 5 | 6 / 6 | Attribution, preparation and excerpt issues await A and C |
| Pastoral psychology | 5 / 5 | 9 / 9 | Partway entry creates no false backlog, summaries count separately |
| Sacred art | 6 / 5 | 9 / 9 | Marian seal, distinct Joseph palette and framed Act |
| Liturgical typography | 6 / 5 | 9 / 9 | Paragraphs, litany emphasis, responsive type |
| First-time pilgrim | 6 / 6 | 9 / 9 | Preview of title and word count, date planner at entry |
| Returning pilgrim | 4 / 4 | 9 / 9 | Reading position restored and next day independent |
| Mobile experience | 6 / 5 | 9 / 9 | Narrow portrait and landscape navigation |
| Accessibility | 6 / 5 | 9 / 9 | Keyboard focus, accessible cancellation and enlarged reading text |
| PWA reliability | 5 / 5 | 9 / 9 | Previously unread prayers loaded with local server stopped |
| Architecture | 5 / 5 | 9 / 9 | Intermediate 8 / 8. Cross-tab corruption reproduced, guarded and retested |

These are individual agent judgements on the development build. They are not an ecclesiastical approval or a formal accessibility certification.

The test matrix covers Chromium at 320×568, 360×800, 390×844, 412×915, 430×932, 768×1024, 1366×768 and 1920×1080. At 412 and 1366 pixels the suite renders all four paths, all 33 days, after shutting down the server. Structural validation covers 410 daily sections and ten shared prayers. It cannot verify translations or theological accuracy.

Physical installation, TalkBack, VoiceOver, Safari, native browser zoom and OS notification delivery remain unverified. Reminders require the app to remain open and the browser to run timers. Logos is opt-in and requires connectivity. Legacy date-only history cannot identify a reader's original intention for an out-of-order day or tell a summary from a completed reading. Migration maps dates relative to the saved start and retains the original list.

### Reproduce from the repository root

Use Node 22 or later, Python 3.11 or later, jsonschema and Playwright with Chromium installed. Set CHROMIUM to the browser executable if using a system installation.

```sh
python tests/validate.py
TZ=Europe/London node tests/dates.mjs
python tests/browser.py
```

Before publishing another build, update the worker version and recheck the cache inventory. Open tabs must close before a waiting worker activates.
