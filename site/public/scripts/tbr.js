import { supabase } from "./supabase.js";
import { getSession, onSessionChange } from "./session-store.js";
import { buildCover } from "./book-dom.js";
import { bookLook } from "./book-look.js";
import { bookPath, loadShelf, moveBook, sameBook } from "./tbr-store.js";
import { setupSearch } from "./tbr-search.js";

const list = document.querySelector("[data-tbr-books]");
const open = document.querySelector("[data-add-book]");
const note = document.querySelector("[data-tbr-note]");
const detail = document.querySelector("[data-tbr-detail]");
let detailBook;
let shelf;
let owner;
let saving = false;
let toastTimer;

function announce(text) {
  let toast = document.querySelector("[data-tbr-toast]");
  if (!toast) {
    toast = document.createElement("div");
    toast.dataset.tbrToast = "";
    toast.className = "toast-banner";
    toast.setAttribute("role", "status");
    document.body.append(toast);
  }
  toast.textContent = text;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2800);
}

function courseBook(node) {
  const { bookId, title, author, cover } = node.dataset;
  const link = node.matches("a") ? node : location;
  return {
    id: bookId, title, author: author || "", coverUrl: cover || "",
    path: link.pathname === "/book/user" ? `/book/user?book_id=${encodeURIComponent(bookId)}` : link.pathname
  };
}

function contains(book) {
  return shelf?.books.some((entry) => sameBook(entry, book));
}

function updateBookmarks() {
  document.querySelectorAll("a[data-book-row], [data-book-status]").forEach((node) => {
    if (!node.dataset.title || !node.dataset.bookId) return;
    const isDetail = node.hasAttribute("data-book-status");
    const book = (isDetail && detailBook) || courseBook(node);
    let button = node.parentElement.querySelector(":scope > .bookmark");
    if (!button) {
      button = document.createElement("button");
      button.type = "button";
      button.className = "bookmark";
      button.innerHTML = '<svg width="18" height="20" viewBox="0 0 18 20" aria-hidden="true"><path d="M3 2h12v16l-6-4-6 4z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg><span></span>';
      node.after(button);
    }
    const saved = Boolean(contains(book));
    button.disabled = !shelf;
    button.setAttribute("aria-pressed", String(saved));
    button.title = saved ? "Remove from TBR" : "Add to TBR";
    button.setAttribute("aria-label", saved ? `Remove ${book.title} from TBR` : `Add ${book.title} to TBR`);
    if (isDetail) button.querySelector("span").textContent = saved ? "On your TBR" : "Add to TBR";
    button.onclick = () => saved ? remove(book) : add(book);
  });
}

function render() {
  updateBookmarks();
  if (!list) return;
  const books = shelf?.books || [];
  open.disabled = !shelf;
  list.hidden = !books.length;
  list.closest(".tbr").classList.toggle("has-books", !!books.length);
  document.querySelector("[data-tbr-count]").textContent = books.length || "";
  document.querySelector("[data-tbr-hint]").textContent = books.length
    ? "Drag books or use the arrows to change your reading order."
    : "Search for a title or bookmark a book from any course.";
  note.textContent = shelf?.localOnly ? "Saved in this browser only." : "";
  list.replaceChildren(...books.map(buildItem));
  list.updatePaging?.();
  window.dispatchEvent(new Event("tbr-updated"));
}

function bookLink(book) {
  const link = document.createElement("a");
  link.className = "ledge-book";
  link.draggable = false;
  link.href = bookPath(book);
  const look = bookLook(book.title, book.author);
  if (!book.path) {
    link.dataset.tbrWork = "";
    link.dataset.bookId = book.id;
    link.dataset.title = book.title;
    link.dataset.author = book.author || "";
    link.style.cssText = look.style;
  }
  const title = document.createElement("span");
  title.className = "ledge-title";
  title.textContent = book.title;
  const meta = document.createElement("span");
  meta.className = "ledge-author";
  meta.textContent = [book.author, book.year].filter(Boolean).join(" · ");
  link.append(buildCover({ ...book, look }), title, meta);
  return link;
}

function showDetails() {
  const desk = detail.querySelector(".reading-desk");
  const placeholder = detail.querySelector("[data-tbr-placeholder]");
  const related = detail.querySelector("[data-related]");
  const work = new URLSearchParams(location.search).get("work");
  detailBook = shelf?.books.find((book) => !book.path && book.id === `/works/${work}`);
  desk.hidden = !detailBook;
  placeholder.hidden = Boolean(detailBook);
  related.hidden = true;
  if (!detailBook) {
    note.textContent = shelf ? "This book is no longer on your TBR." : "Loading book…";
    return;
  }

  const { id, title, author, year, coverUrl } = detailBook;
  document.title = `${title} | Literature Course Library`;
  desk.querySelector(".book-cover")?.remove();
  desk.prepend(buildCover({ ...detailBook, look: bookLook(title, author), className: "book-cover--hero" }));
  desk.querySelector(".page-title").textContent = title;
  desk.querySelector(".book-author").textContent = author || "";
  desk.querySelector("[data-publication]").textContent = year ? `First published in ${year}` : "To be read";
  const widget = desk.querySelector("[data-book-status]");
  Object.assign(widget.dataset, { bookId: id, title, author: author || "", cover: coverUrl || "" });
  window.dispatchEvent(new Event("book-status-updated"));

  const others = shelf.books.filter((book) => book.id !== id);
  related.hidden = !others.length;
  const row = related.querySelector(".shelf-books");
  row.replaceChildren(...others.map(bookLink));
  row.updatePaging?.();
}

function buildItem(book, index, books) {
  const item = document.createElement("li");
  item.className = "book-tile";
  const tools = document.createElement("div");
  tools.className = "tbr-tools";
  tools.textContent = String(index + 1).padStart(2, "0");
  function control(symbol, label, action, disabled = false) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "icon-button";
    button.textContent = symbol;
    button.title = label;
    button.setAttribute("aria-label", label);
    button.disabled = disabled;
    button.onclick = action;
    tools.append(button);
  }
  control("←", `Move ${book.title} earlier`, () => move(index, index - 1), index === 0);
  control("→", `Move ${book.title} later`, () => move(index, index + 1), index === books.length - 1);
  control("×", `Remove ${book.title} from shelf`, () => remove(book, index));
  item.append(tools, bookLink(book));
  item.draggable = true;
  item.ondragstart = (event) => {
    event.dataTransfer.setData("application/x-tbr", String(index));
    event.dataTransfer.effectAllowed = "move";
  };
  item.ondragover = (event) => {
    if (!event.dataTransfer.types.includes("application/x-tbr")) return;
    event.preventDefault();
    item.classList.add("drop-target");
  };
  item.ondragleave = () => item.classList.remove("drop-target");
  item.ondrop = (event) => {
    event.preventDefault();
    item.classList.remove("drop-target");
    const from = event.dataTransfer.getData("application/x-tbr");
    if (from) move(Number(from), index);
  };
  return item;
}

async function commit(books, message, focus) {
  if (saving) {
    announce("Saving your last change. Try again in a moment.");
    return false;
  }
  if (!shelf || books === shelf.books) return false;
  const current = shelf;
  saving = true;
  try {
    await current.save(books);
    if (current !== shelf) return false;
    shelf.books = books;
    render();
    if (focus) focus();
    announce(message);
    return true;
  } catch {
    if (current === shelf) {
      await refresh(await getSession());
      announce("Couldn’t save your change. Check your list and try again.");
    }
    return false;
  } finally {
    saving = false;
  }
}

function move(from, to) {
  const books = moveBook(shelf.books, from, to);
  return commit(books, `${books[to].title} moved to position ${to + 1}.`, () => {
    const buttons = list.children[to].querySelectorAll("button");
    const button = buttons[from < to ? 1 : 0];
    (button.disabled ? buttons[from < to ? 0 : 1] : button).focus();
  });
}

function remove(book, index) {
  return commit(shelf.books.filter((entry) => !sameBook(entry, book)), "Removed from TBR.", () => {
    if (index === undefined) return;
    const next = list.children[Math.min(index, shelf.books.length - 1)];
    (next?.querySelector("a") || open).focus();
  });
}

function add(book) {
  if (!shelf || contains(book)) return false;
  return commit([...shelf.books, book], "Added to TBR.");
}

let sequence = 0;
async function refresh(session) {
  const request = ++sequence;
  if (owner !== session?.user.id) document.querySelector("[data-book-search]")?.close();
  owner = session?.user.id;
  shelf = null;
  if (detail) showDetails();
  render();
  if (!session) return;
  try {
    const loaded = await loadShelf(supabase, session.user);
    if (sequence !== request) return;
    shelf = loaded;
    if (detail) showDetails();
    render();
  } catch {
    if (sequence !== request) return;
    const error = "Couldn’t load your TBR. Reload to try again.";
    if (note) note.textContent = error;
    else announce(error);
  }
}

if (list || document.querySelector(".ledge-wall, [data-book-status]")) {
  if (list) setupSearch({ add, contains, courseBook });
  onSessionChange((session) => {
    if (owner !== session?.user.id) refresh(session);
  });
  window.addEventListener("pageshow", async (event) => {
    if (event.persisted) refresh(await getSession());
  });
  for (const event of ["course-rows-updated", "book-rows-updated", "book-status-updated"]) {
    window.addEventListener(event, updateBookmarks);
  }
}
