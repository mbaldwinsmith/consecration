# Scripture in the Fiat Edition

Every daily Scripture reading and optional verse lookup uses the **Douay–Rheims American Edition (1899)**. The English College at Douai translated the Bible from the Latin Vulgate. The text is in the public domain, courtesy of [eBible.org](https://ebible.org/details.php?id=engDRA). See the [edition index](https://ebible.org/engDRA/).

The 110 readings draw on 275 distinct verse addresses. The four pathways share one edition. The app also stores 22 local lookups for references in the notes and meditations. No external Bible script is loaded.

## Editorial choices

- Preserve the selection for each day, including short excerpts and discontinuous readings. Paragraphs separate verse groups and break up longer readings. Footnotes, lexical tags and headings are omitted. Words in the main Scripture sections follow the source, including its historical spelling, punctuation and capitalisation.
- Use the edition’s Psalm numbers in the reader. The source notes give the corresponding modern numbers. Psalm 129:4–6 includes the waiting and morning watch imagery of modern Psalm 130:5–6, distributed differently across the verses.
- On St Joseph Day 15 begin with “Israel was a child” in Hosea 11:1. The electronic text joins the preceding clause to these words, duplicating “Israel”. Compare [Osee 11](https://www.drbo.org/chapter/33011.htm).
- On St Joseph Day 23 both archive formats omit the second half of Psalm 127:3. Restore the line about children at the table from the [Douay–Rheims text of Psalm 127:3](https://www.drbo.org/chapter/21127.htm#3). The reader and the verification script identify this supplement.
- Align direct biblical quotations in the surrounding notes, meditations and prayers with the edition. Quoted fragments may begin with a capital letter or end with sentence punctuation. St Joseph Day 21 now distinguishes Pharaoh’s direction to the Egyptians in Genesis 41:55 from Mary’s direction to the servants at Cana in John 2:5.
- The public-domain designation applies to this biblical text. The [separate devotional source review](sources.md) covers other translations, prayers and Acts.

## Reproduce the comparison

The same eBible source was encoded twice. The two files offer a check on extraction errors but can share omissions. Use the archives pinned in [Empyreum’s source register](https://github.com/mbaldwinsmith/empyreum/blob/dce0193d2922e16d6b5e6517863f0583743a6328/sources/editions.json).

| Format | Pinned copy | Publisher archive |
|---|---|---|
| USFX | [engDRA.xml.zip](https://github.com/mbaldwinsmith/empyreum/blob/dce0193d2922e16d6b5e6517863f0583743a6328/dev/import-kit/engDRA.xml.zip) | [eBible USFX](https://ebible.org/Scriptures/engDRA_usfx.zip) |
| USFM | [engDRA.zip](https://github.com/mbaldwinsmith/empyreum/blob/dce0193d2922e16d6b5e6517863f0583743a6328/dev/import-kit/engDRA.zip) | [eBible USFM](https://ebible.org/Scriptures/engDRA_usfm.zip) |

From the project root, with both pinned files in the parent folder, run

```sh
python tests/douay.py ../engDRA.xml.zip ../engDRA.zip
```

The test checks both archive digests, compares all 35,811 addresses and their text, then verifies the readings, excerpt boundaries, notes and inline lookups. The archives are test inputs only. The app does not download them.

## Daily register


### Contemporary

| Day | Douay–Rheims | Extent |
|---:|---|---|
| [1](../prayers/contemporary/day-01.json) | Ephesians 1:3–5 | Continuous |
| [2](../prayers/contemporary/day-02.json) | Luke 1:26–31, 38 | Selected verses |
| [3](../prayers/contemporary/day-03.json) | Luke 1:46–55 | Continuous |
| [4](../prayers/contemporary/day-04.json) | Luke 1:39–45 | Continuous |
| [5](../prayers/contemporary/day-05.json) | Luke 2:51–52 | Continuous |
| [6](../prayers/contemporary/day-06.json) | John 2:1–5 | Continuous |
| [7](../prayers/contemporary/day-07.json) | John 19:25–27 | Continuous |
| [8](../prayers/contemporary/day-08.json) | Acts 1:12–14 | Continuous |
| [9](../prayers/contemporary/day-09.json) | Revelation 12:1 | Continuous |
| [10](../prayers/contemporary/day-10.json) | Romans 8:28 | Continuous |
| [11](../prayers/contemporary/day-11.json) | Luke 11:27–28 | Continuous |
| [12](../prayers/contemporary/day-12.json) | Genesis 3:15 | Continuous |
| [13](../prayers/contemporary/day-13.json) | Luke 1:39–45 | Continuous |
| [14](../prayers/contemporary/day-14.json) | Romans 5:18–19 | Continuous |
| [15](../prayers/contemporary/day-15.json) | Luke 1:45 | Continuous |
| [16](../prayers/contemporary/day-16.json) | Philippians 4:6–7 | Continuous |
| [17](../prayers/contemporary/day-17.json) | 1 John 4:18 | Continuous |
| [18](../prayers/contemporary/day-18.json) | Luke 1:46–49 | Continuous |
| [19](../prayers/contemporary/day-19.json) | Isaiah 7:14 | Continuous |
| [20](../prayers/contemporary/day-20.json) | Luke 2:19 | Continuous |
| [21](../prayers/contemporary/day-21.json) | Luke 1:35 | Continuous |
| [22](../prayers/contemporary/day-22.json) | John 19:26–27 | Continuous |
| [23](../prayers/contemporary/day-23.json) | Romans 12:1 | Continuous |
| [24](../prayers/contemporary/day-24.json) | Philippians 4:6–7 | Continuous |
| [25](../prayers/contemporary/day-25.json) | Micah 5:2–3 | Excerpt |
| [26](../prayers/contemporary/day-26.json) | Luke 1:52–53 | Continuous |
| [27](../prayers/contemporary/day-27.json) | Psalm 130:1–2 | Continuous · modern Psalm 131:1–2 |
| [28](../prayers/contemporary/day-28.json) | Romans 6:3–4 | Continuous |
| [29](../prayers/contemporary/day-29.json) | Hebrews 12:1–2 | Excerpt |
| [30](../prayers/contemporary/day-30.json) | Revelation 5:8 | Continuous |
| [31](../prayers/contemporary/day-31.json) | 1 John 1:8–9 | Continuous |
| [32](../prayers/contemporary/day-32.json) | Isaiah 40:31 | Continuous |
| [33](../prayers/contemporary/day-33.json) | John 19:27 | Continuous |

### St Joseph

| Day | Douay–Rheims | Extent |
|---:|---|---|
| [1](../prayers/joseph/day-01.json) | Matthew 1:18–20 | Continuous |
| [2](../prayers/joseph/day-02.json) | Matthew 1:19 | Continuous |
| [3](../prayers/joseph/day-03.json) | Matthew 2:13–14 | Continuous |
| [4](../prayers/joseph/day-04.json) | Matthew 1:24–25 | Continuous |
| [5](../prayers/joseph/day-05.json) | Matthew 2:13–15 | Continuous |
| [6](../prayers/joseph/day-06.json) | Sirach 44:1 | Continuous |
| [7](../prayers/joseph/day-07.json) | Sirach 44:7 | Continuous |
| [8](../prayers/joseph/day-08.json) | Matthew 1:18–20 | Continuous |
| [9](../prayers/joseph/day-09.json) | Matthew 5:8 | Continuous |
| [10](../prayers/joseph/day-10.json) | Luke 2:4–5 | Continuous |
| [11](../prayers/joseph/day-11.json) | Proverbs 3:5–6 | Continuous |
| [12](../prayers/joseph/day-12.json) | Luke 2:6–7 | Continuous |
| [13](../prayers/joseph/day-13.json) | Luke 2:28–35 | Continuous |
| [14](../prayers/joseph/day-14.json) | Luke 2:51–52 | Continuous |
| [15](../prayers/joseph/day-15.json) | Hosea 11:1–3 | Excerpt |
| [16](../prayers/joseph/day-16.json) | Matthew 2:13–14 | Continuous |
| [17](../prayers/joseph/day-17.json) | Luke 2:39–40 | Continuous |
| [18](../prayers/joseph/day-18.json) | Mark 6:3 | Continuous |
| [19](../prayers/joseph/day-19.json) | Luke 2:48–49 | Continuous |
| [20](../prayers/joseph/day-20.json) | Psalm 115:6 | Continuous · modern Psalm 116:15 |
| [21](../prayers/joseph/day-21.json) | Genesis 45:7–9 | Continuous |
| [22](../prayers/joseph/day-22.json) | Isaiah 22:22 | Continuous |
| [23](../prayers/joseph/day-23.json) | Psalm 127:1–3 | Continuous · modern Psalm 128:1–3 · supplemented as above |
| [24](../prayers/joseph/day-24.json) | Romans 4:18 | Continuous |
| [25](../prayers/joseph/day-25.json) | Psalm 104:17–21 | Continuous · modern Psalm 105:17–21 |
| [26](../prayers/joseph/day-26.json) | John 2:5 | Continuous |
| [27](../prayers/joseph/day-27.json) | Philippians 1:21–23 | Continuous |
| [28](../prayers/joseph/day-28.json) | Joshua 24:15 | Excerpt |
| [29](../prayers/joseph/day-29.json) | Genesis 39:2–4 | Continuous |
| [30](../prayers/joseph/day-30.json) | James 1:5 | Continuous |
| [31](../prayers/joseph/day-31.json) | Lamentations 3:22–23 | Continuous |
| [32](../prayers/joseph/day-32.json) | Matthew 25:1–4 | Continuous |
| [33](../prayers/joseph/day-33.json) | Matthew 1:24–25 | Continuous |

### Lite

| Day | Douay–Rheims | Extent |
|---:|---|---|
| [1](../prayers/lite/day-01.json) | Luke 1:38 | Excerpt |
| [2](../prayers/lite/day-02.json) | Micah 6:8 | Continuous |
| [3](../prayers/lite/day-03.json) | 1 John 4:19 | Continuous |
| [4](../prayers/lite/day-04.json) | Luke 10:42 | Continuous |
| [5](../prayers/lite/day-05.json) | Romans 8:1 | Continuous |
| [6](../prayers/lite/day-06.json) | Luke 1:28 | Continuous |
| [7](../prayers/lite/day-07.json) | Luke 1:45 | Continuous |
| [8](../prayers/lite/day-08.json) | Luke 1:39–40 | Continuous |
| [9](../prayers/lite/day-09.json) | John 19:27 | Continuous |
| [10](../prayers/lite/day-10.json) | John 1:14 | Continuous |
| [11](../prayers/lite/day-11.json) | John 14:6 | Continuous |
| [12](../prayers/lite/day-12.json) | John 19:25 | Continuous |
| [13](../prayers/lite/day-13.json) | Luke 2:19 | Continuous |
| [14](../prayers/lite/day-14.json) | Romans 8:28 | Continuous |
| [15](../prayers/lite/day-15.json) | John 2:5 | Continuous |
| [16](../prayers/lite/day-16.json) | Philippians 4:6–7 | Continuous |
| [17](../prayers/lite/day-17.json) | Luke 1:46–47 | Continuous |
| [18](../prayers/lite/day-18.json) | Matthew 6:14 | Continuous |
| [19](../prayers/lite/day-19.json) | Luke 18:1 | Continuous |
| [20](../prayers/lite/day-20.json) | Hebrews 12:1 | Continuous |
| [21](../prayers/lite/day-21.json) | Luke 1:35 | Excerpt |
| [22](../prayers/lite/day-22.json) | Revelation 12:1 | Continuous |
| [23](../prayers/lite/day-23.json) | Deuteronomy 30:19 | Excerpt |
| [24](../prayers/lite/day-24.json) | Romans 12:1 | Continuous |
| [25](../prayers/lite/day-25.json) | Psalm 90:11 | Continuous · modern Psalm 91:11 |
| [26](../prayers/lite/day-26.json) | Colossians 3:17 | Continuous |
| [27](../prayers/lite/day-27.json) | Lamentations 3:22–23 | Continuous |
| [28](../prayers/lite/day-28.json) | Joshua 24:15 | Excerpt |
| [29](../prayers/lite/day-29.json) | Isaiah 41:10 | Continuous |
| [30](../prayers/lite/day-30.json) | Luke 11:28 | Continuous |
| [31](../prayers/lite/day-31.json) | Psalm 45:11 | Excerpt · modern Psalm 46:10 |
| [32](../prayers/lite/day-32.json) | Psalm 129:4–6 | Excerpt · modern Psalm 130:5–6 |
| [33](../prayers/lite/day-33.json) | Proverbs 23:26 | Continuous |

### Traditional

| Day | Douay–Rheims | Extent |
|---:|---|---|
| [1](../prayers/traditional/day-01.json) | Matthew 5:1–19 | Continuous |
| [2](../prayers/traditional/day-02.json) | Matthew 5:48; 6:1–15 | Continuous |
| [3](../prayers/traditional/day-03.json) | Matthew 7:1–14 | Continuous |
| [13](../prayers/traditional/day-13.json) | Luke 11:1–10 | Continuous |
| [15](../prayers/traditional/day-15.json) | Luke 13:1–5 | Continuous |
| [17](../prayers/traditional/day-17.json) | Luke 16:1–8 | Continuous |
| [18](../prayers/traditional/day-18.json) | Luke 17:1–10 | Continuous |
| [19](../prayers/traditional/day-19.json) | Luke 18:15–30 | Continuous |
| [20](../prayers/traditional/day-20.json) | Luke 2:16–21, 45–52 | Selected verses |
| [28](../prayers/traditional/day-28.json) | Matthew 26:1–2, 26–29, 36–46 | Selected verses |
| [30](../prayers/traditional/day-30.json) | Matthew 27:36–44 | Continuous |
