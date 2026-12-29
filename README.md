<p align="center">
  <a href="https://consecration.live/"><img src="icons/marian-512.png" width="116" alt="A gold cross above Mary’s monogram, encircled by twelve stars"></a>
</p>

<h1 align="center">Consecration</h1>

<p align="center"><em>The Fiat Edition</em><br>Thirty-three days of prayer, one day at a time.</p>

<p align="center">
  <a href="https://consecration.live/"><img alt="Open Consecration" src="https://img.shields.io/badge/Open-Consecration-173B70?style=flat-square&amp;labelColor=102744"></a>
  <img alt="4 pathways" src="https://img.shields.io/badge/4-pathways-F4CA7B?style=flat-square&amp;labelColor=102744">
  <a href="review/scripture.md"><img alt="Douay–Rheims 1899" src="https://img.shields.io/badge/Douay%E2%80%93Rheims-1899-F4CA7B?style=flat-square&amp;labelColor=102744"></a>
  <img alt="Offline PWA" src="https://img.shields.io/badge/Offline-PWA-173B70?style=flat-square&amp;labelColor=102744">
</p>

<p align="center"><strong><a href="https://consecration.live/">Begin your preparation</a></strong> · <a href="review/README.md">See inside the app</a></p>

Mary’s *fiat* was her yes to God. Consecration offers a little space each day to consider what your own yes might mean, as you prepare to give yourself to Jesus through Mary or to entrust yourself to St Joseph.

## Choose a path

| Pathway | A rhythm of prayer |
| --- | --- |
| **Traditional** | Follow St Louis de Montfort through twelve days of preparation and three weeks devoted to knowing yourself, Mary and Jesus. |
| **Contemporary** | Walk with Mary from the Annunciation to Pentecost and reflect on trust, hope and the gift of yourself. |
| **Lite** | Spend a few quiet moments with a shorter Marian reflection and prayer. |
| **St Joseph** | Contemplate Joseph’s hidden life, his work and his care for the Holy Family. |

Begin today or choose a feast and let the planner count back. The Traditional path places the Act of Consecration **the day after Day 33**. The other three include it **on Day 33**.

## Make it your own

Choose a comfortable type size and spacing, then enter **Quiet** mode. If you miss a day, **Journey** keeps your place. You can revisit a reflection or read its summary without marking the day complete.

When the day comes, print the Act with space to sign and date it. You can save the date on your device for an invitation to renew your consecration next year.

**To pray offline**, open the app while connected and wait for **Offline library ready** in the menu. You can also install it on your home screen. Progress stays in this browser, so clearing site data can erase it.

## Sources

All 110 daily Scripture readings use the public-domain [Douay–Rheims American Edition (1899)](https://ebible.org/details.php?id=engDRA). Permissions for some other devotional translations remain under review.

[Scripture register](review/scripture.md) · [Devotional sources and permissions](review/sources.md) · [England and Wales calendar](review/calendar.md)

<details>
<summary><strong>Run locally or contribute</strong></summary>

The app uses plain JavaScript modules, CSS and a service worker. No build step is required. From the repository root, run `python3 -m http.server 3000` and open [localhost:3000](http://localhost:3000).

The 132 daily entries live in `prayers/<mode>/day-NN.json`. For corrections, check the [schema](prayers/schema.json), run `python3 tests/validate.py` with `jsonschema` installed and open a pull request with the source.

For releases, serve from the origin root over HTTPS, bump the cache version in [sw.js](sw.js) and verify the library offline in a fresh tab.

</details>
