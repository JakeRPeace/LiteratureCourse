import { applyCover } from "./cover-choice.js";

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function hidden(node) {
  node.setAttribute("aria-hidden", "true");
  return node;
}

export function buildCover({ id, title = "", author = "", look, className = "" }) {
  const cover = hidden(el("span", `book-cover ${className}`.trim()));
  if (look) cover.style.cssText = look.style;

  const art = el("span", "cover-art");
  const coverTitle = el("span", "cover-title", title);
  coverTitle.dataset.coverTitle = "";
  const coverAuthor = el("span", "cover-author", author);
  coverAuthor.dataset.coverAuthor = "";
  art.append(coverTitle, coverAuthor);
  cover.append(art);

  cover.dataset.coverId = id;
  applyCover(cover);
  return cover;
}

export function buildStatusPill() {
  const pill = el("span", "status-pill");
  pill.dataset.statusPill = "";
  pill.dataset.status = "not_started";
  const label = el("span", "status-label", "Not started");
  label.dataset.statusLabel = "";
  pill.append(hidden(el("span", "status-dot")), label);
  return pill;
}

export function buildLedgeBook({ id, title = "", author = "", sub = "", coverUrl = "", href, look, source = "", current = false }) {
  const tile = el("div", "book-tile");
  const item = el(current ? "span" : "a", "ledge-book");
  if (current) item.setAttribute("aria-current", "page");
  else item.href = href;
  item.style.cssText = look.style;
  item.dataset.title = title;
  item.dataset.author = author;
  item.dataset.cover = coverUrl;
  item.dataset.bookRow = "";
  item.dataset.bookId = id;
  item.dataset.status = "not_started";
  if (source) item.dataset.bookSource = source;

  const label = el("span", "ledge-label");
  label.append(
    el("span", "ledge-title", title),
    el("span", "ledge-author", author || sub),
    buildStatusPill()
  );

  item.append(buildCover({ id, title, author, look }), label);
  tile.append(item);
  return tile;
}
