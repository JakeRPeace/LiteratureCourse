<h1 align="center">
  <a href="https://lit.peaces.lol/"><img src=".github/readme/library.png" width="100%" alt="Literature Course Library"></a>
</h1>

<p align="center">
  <strong>12 self-paced courses · 99 works</strong>
</p>
<p align="center">
  <a href="https://lit.peaces.lol/"><strong>Open library ↗</strong></a> ·
  <a href="00-09%20Templates%20and%20Resources/00%20System%20Management/00.00%20Master%20Index.md">All titles</a> ·
  <a href="#run-locally">Run locally</a>
</p>

<p align="center">
  <a href="20-29%20Great%20Literature%20102%20-%20Science%20Fiction%20and%20Fantasy/21%20Books/21.11%20Dune%20-%20Frank%20Herbert/01%20Pre-Reading%20Guide.md"><img src=".github/readme/dune.png" width="20%" alt="Read the pre-reading guide for Dune"></a><a
    href="110-119%20Great%20Literature%20111%20-%20Classic%20Fantasy/111%20Books/111.04%20The%20Lord%20of%20the%20Rings%20-%20J.R.R.%20Tolkien/01%20Pre-Reading%20Guide.md"><img src=".github/readme/the-lord-of-the-rings.png" width="20%" alt="Read the pre-reading guide for The Lord of the Rings"></a><a
    href="120-129%20Great%20Literature%20112%20-%20Modern%20Fantasy/121%20Books/121.06%20Piranesi%20-%20Susanna%20Clarke/01%20Pre-Reading%20Guide.md"><img src=".github/readme/piranesi.png" width="20%" alt="Read the pre-reading guide for Piranesi"></a><a
    href="10-19%20Great%20Literature%20101%20-%20Modern%20Literature/11%20Books/11.06%20Mrs%20Dalloway%20-%20Virginia%20Woolf/01%20Pre-Reading%20Guide.md"><img src=".github/readme/mrs-dalloway.png" width="20%" alt="Read the pre-reading guide for Mrs Dalloway"></a><a
    href="120-129%20Great%20Literature%20112%20-%20Modern%20Fantasy/121%20Books/121.03%20The%20Blade%20Itself%20-%20Joe%20Abercrombie/01%20Pre-Reading%20Guide.md"><img src=".github/readme/the-blade-itself.png" width="20%" alt="Read the pre-reading guide for The Blade Itself"></a>
</p>
<p align="center"><em>Pick a cover to open a guide.</em></p>

## Read along with *Piranesi*

In Susanna Clarke’s *Piranesi*, a man knows the tides of his enormous house better than he knows his own past. **What happens when the most reliable witness is a stranger to himself?**

Bring your own copy. Start with the first guide and save the analysis for after the ending.

1. **Before you start** · [Pre-reading guide](120-129%20Great%20Literature%20112%20-%20Modern%20Fantasy/121%20Books/121.06%20Piranesi%20-%20Susanna%20Clarke/01%20Pre-Reading%20Guide.md)<br>Sketch the halls as the narrator describes them.
2. **As you read** · [Chapter notes](120-129%20Great%20Literature%20112%20-%20Modern%20Fantasy/121%20Books/121.06%20Piranesi%20-%20Susanna%20Clarke/02%20Chapter-by-Chapter%20Notes.md)<br>Mark the first time a journal entry makes you doubt an earlier one.
3. **After the last page** · [Post-reading analysis](120-129%20Great%20Literature%20112%20-%20Modern%20Fantasy/121%20Books/121.06%20Piranesi%20-%20Susanna%20Clarke/03%20Post-Reading%20Analysis.md)<br>Revisit your map. Would you call this place a prison, a home, or both?

## Find a course

Each link opens a syllabus. Start anywhere, or use the [master index](00-09%20Templates%20and%20Resources/00%20System%20Management/00.00%20Master%20Index.md) to find a particular author or book.

| Shelf | Syllabi |
| :--- | :--- |
| **Science fiction** | [102 · Classic Science Fiction](20-29%20Great%20Literature%20102%20-%20Science%20Fiction%20and%20Fantasy/20%20Management/20.01%20Syllabus.md) · [110 · Modern Science Fiction](100-109%20Great%20Literature%20110%20-%20Modern%20Science%20Fiction/100%20Management/100.01%20Syllabus.md) |
| **Fantasy** | [111 · Classic Fantasy](110-119%20Great%20Literature%20111%20-%20Classic%20Fantasy/110%20Management/110.01%20Syllabus.md) · [112 · Modern Fantasy](120-129%20Great%20Literature%20112%20-%20Modern%20Fantasy/120%20Management/120.01%20Syllabus.md) · [107 · Romantasy](70-79%20Great%20Literature%20107%20-%20Romantasy/70%20Management/70.01%20Syllabus.md) |
| **Literature** | [101 · Modern Literature](10-19%20Great%20Literature%20101%20-%20Modern%20Literature/10%20Management/10.01%20Syllabus.md) · [103 · Poetry](30-39%20Great%20Literature%20103%20-%20Poetry/30%20Management/30.01%20Syllabus.md) · [104 · Modern Future Classics](40-49%20Great%20Literature%20104%20-%20Modern%20Future%20Classics/40%20Management/40.01%20Syllabus.md) |
| **Power and place** | [105 · Political Novels](50-59%20Great%20Literature%20105%20-%20Political%20Novels/50%20Management/50.01%20Syllabus.md) · [106 · Southern Gothic](60-69%20Great%20Literature%20106%20-%20Southern%20Gothic/60%20Management/60.01%20Syllabus.md) |
| **Lives and ideas** | [108 · Biography and Autobiography](80-89%20Great%20Literature%20108%20-%20Biography%20and%20Autobiography/80%20Management/80.01%20Syllabus.md) · [109 · Introduction to Philosophy](90-99%20Great%20Literature%20109%20-%20Introduction%20to%20Philosophy/90%20Management/90.01%20Syllabus.md) |

## Make the library yours

[Open the web app](https://lit.peaces.lol/) and choose **Continue as Guest** to explore. Sign in with your own account to keep your reading list, progress, scores and cover choices in sync across devices.

- **Build your To Be Read shelf.** Bookmark a course book or search Open Library by title. Drag books into order or move them one place at a time.
- **Pick up where you left off.** Mark a book in progress to put it in Continue reading. When you finish, give it a score out of five.
- **Choose a cover.** Books start with an illustrated jacket. Switch to an Open Library cover on the details page, or switch back to the illustration anytime.
- **Design a short course.** Tell the course assistant what you’re curious about and refine a private three-book reading list.

Guest reading lists and cover choices stay in the current browser.

---

## Run locally

The [server-rendered Astro app](site/) reads Markdown from the course folders at the repository root. Supabase handles accounts, reader data and the published catalog. Vercel serves the site.

Use Node.js 22 and npm. From the repository root, install the app and create its local configuration.

```bash
cd site
npm ci
cp .env.example .env
```

Enable email and password sign-in in a Supabase project and run [the schema](site/supabase/schema.sql) in its SQL editor. Set `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_ANON_KEY` in `site/.env`, then run `npm run dev` from `site/`.

<details>
<summary><strong>Optional features and deployment</strong></summary>

Open Library search needs no extra key. For local course chat, set `AI_GATEWAY_API_KEY`. Use `AI_GATEWAY_MODEL` to override the default model.

Set the Vercel root to `site/`. The full `npm run build` pipeline validates content, fetches covers when enabled, syncs and verifies the catalog when configured, builds Astro and patches the Vercel runtime.

**A configured build replaces the system catalog in Supabase.** Keep `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in the build environment. Never expose the service role key to the browser. Use `npm run validate` for a content-only check.

[Deployment guide](DEPLOYMENT.md) · [Supabase checklist](SUPABASE_MIGRATION_CHECKLIST.md) · [Cover and sync commands](site/WEBSITE.md)

</details>

## Add to the collection

Some older guides are still outlines. To fill one in or add a new course, start with the [course creation guide](00-09%20Templates%20and%20Resources/00%20System%20Management/00.01%20Course%20Creation%20Guide.md) and [templates](00-09%20Templates%20and%20Resources/README.md). The folders use Johnny.Decimal numbering. For example, *Piranesi* is book `121.06` in area `120-129`, displayed as course **112**.

Follow the [frontmatter rules](FORMAT.md). When a reading list changes, update the course README, index, syllabus and master index together. Run both checks from `site/`.

```bash
npm run validate
npm run test:run
```

<p align="center">
  <a href="CONTRIBUTING.md">Contributing</a> ·
  <a href="DESIGN.md">Design notes</a> ·
  <a href="LICENSE">MIT license</a>
</p>
