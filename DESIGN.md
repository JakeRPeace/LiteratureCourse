---
name: Literature Course Library
description: A personal reading list and a curated collection of literature courses.
colors:
  wall: "#faf9f6"
  paper: "#f0ebf6"
  paper-raised: "#fffefa"
  ink: "#292234"
  ink-soft: "#645e69"
  shelf: "#30253e"
  shelf-ink: "#faf9f6"
  shelf-muted: "#e3dae8"
  accent: "#902852"
  moss: "#246352"
  line: "#dfdce0"
  line-strong: "#bdb6c2"
  tbr: "#ede8f7"
typography:
  display:
    fontFamily: "Newsreader Variable, Newsreader, Georgia, serif"
    fontSize: "clamp(2.7rem, 5vw, 4rem)"
    fontWeight: 450
    lineHeight: 1.08
    letterSpacing: "-0.045em"
  headline:
    fontFamily: "Newsreader Variable, Newsreader, Georgia, serif"
    fontSize: "clamp(1.65rem, 2.8vw, 2.05rem)"
    fontWeight: 450
    lineHeight: 1.15
  body:
    fontFamily: "Instrument Sans Variable, Instrument Sans, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  reading:
    fontFamily: "Newsreader Variable, Newsreader, Georgia, serif"
    fontSize: "1.18rem"
    fontWeight: 400
    lineHeight: 1.65
  catalogue:
    fontFamily: "Courier Prime, monospace"
    fontSize: "14px"
    fontWeight: 400
rounded:
  cover: "5px"
  control: "9px"
  surface: "12px"
  dialog: "18px"
spacing:
  row: "12px"
  inline: "16px"
  card: "22px"
  gutter: "32px"
  section: "36px"
  page-end: "72px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.paper-raised}"
    rounded: "{rounded.control}"
    padding: "11px 18px"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "11px 18px"
  mast:
    backgroundColor: "{colors.wall}"
    textColor: "{colors.ink}"
    padding: "22px 32px"
  course-status:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.surface}"
    padding: "20px 24px"
---

# Literature Course Library

The visual reference is a contemporary literary catalogue. Use a warm canvas, dark plum text, fine rules and generous margins. Let the jackets supply most of the color. Use berry for primary actions, focus and active bookmarks, and green for completed reading.

## Home and navigation

The sleeping cat on a stack of books links home. Use the compact `site/public/library-cat.svg` for the wordmark and icons. Reserve the wide illustration in `LibraryArt.astro` for the empty shelf and sign-in page. The navigation goes directly to To be read and Courses. Setup and deployment links live in the footer.

To be read comes first. The empty list pairs a short invitation with an illustration. Once there are books, give that space to the ordered list. Show Continue reading only when a reader has work in progress or needs to see a loading error. Each course keeps its own reading order and links to its materials.

## Books and controls

- Use a 2:3 cover with the full title and author below. A book link and its bookmark button are separate controls.
- Default to an illustrated jacket. `site/public/scripts/book-look.js` selects a palette and a print from `site/public/jackets.svg` using the title and author. The AI and Open Library buttons on the details page set the reader’s choice for that book across their signed-in devices. Guest choices stay in the browser. Keep the illustration visible while a requested image loads or if it fails.
- Course books link to their guides. Titles found online open an in-app details page with reading controls and a link back to the TBR.
- Use the same layout for system and reader-created courses. Keep `BookTile.astro`, `BookCover.astro` and the builders in `book-dom.js` aligned.
- Rows support swipe, keyboard navigation and paging buttons. On the TBR, show the position, earlier and later controls and removal for each book. Dragging is optional.
- Use plain text alongside status dots. Keep focus visible, provide accessible button names and preserve reduced-motion preferences. Navigation should respond immediately.

## Reading

Use Newsreader for titles and guide prose, Instrument Sans for controls and metadata, and Courier Prime for ordering and course numbers. Guides use a centered column up to 68ch wide, with room between headings and horizontally scrollable tables. Keep decorative art out of long-form reading.
