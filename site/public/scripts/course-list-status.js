import { supabase } from "./supabase.js";
import { getSession, onSessionChange } from "./session-store.js";
import { applyStatus } from "./status-ui.js";
import { buildCover } from "./book-dom.js";

let loadedStatuses;

function collect() {
  return {
    shelves: Array.from(document.querySelectorAll("[data-course-row]")),
    books: Array.from(document.querySelectorAll("[data-course-row] [data-book-row], [data-tbr-books] [data-tbr-work]"))
  };
}

function deriveStatus(read, inProgress, total) {
  if (!total) return "not_started";
  if (read >= total) return "read";
  if (read > 0 || inProgress > 0) return "in_progress";
  return "not_started";
}

function countLabel(read, total) {
  if (read > 0) return `${read} of ${total} read`;
  return `${total} ${total === 1 ? "book" : "books"}`;
}

function renderTable(entries, message) {
  const table = document.querySelector("[data-reading-table]");
  if (!table) return;
  const list = table.querySelector("[data-table-books]");
  const empty = table.querySelector("[data-table-empty]");
  list.replaceChildren();
  table.hidden = !entries.length && !message;

  if (!entries.length) {
    list.hidden = true;
    empty.hidden = false;
    empty.textContent = message;
    return;
  }

  entries.forEach((entry) => {
    const title = entry.dataset.title || "";
    const author = entry.dataset.author || "";
    const link = document.createElement("a");
    link.className = "table-book";
    link.href = entry.href;
    link.setAttribute("aria-label", `Continue ${title}${author ? ` by ${author}` : ""}`);
    link.append(
      buildCover({
        id: entry.dataset.bookId,
        title,
        author,
        coverUrl: entry.dataset.cover,
        look: { style: entry.style.cssText }
      })
    );
    link.append(title);
    list.append(link);
  });

  list.hidden = false;
  empty.hidden = true;
}

function render(statusMap) {
  loadedStatuses = statusMap;
  const { shelves, books } = collect();

  books.forEach((book) => {
    applyStatus(book, statusMap.get(book.dataset.bookId) || "not_started");
  });

  shelves.forEach((shelf) => {
    const entries = Array.from(shelf.querySelectorAll("[data-book-row]"));
    const total = Number(shelf.dataset.totalBooks) || entries.length;
    const read = entries.filter((entry) => entry.dataset.status === "read").length;
    const inProgress = entries.filter((entry) => entry.dataset.status === "in_progress").length;
    applyStatus(shelf, deriveStatus(read, inProgress, total));
    const count = shelf.querySelector("[data-shelf-count]");
    if (count) count.textContent = countLabel(read, total);
  });

  renderTable(
    books.filter((book) => book.dataset.status === "in_progress"),
    ""
  );
}

function renderUnavailable(status, label, message) {
  loadedStatuses = null;
  const { shelves, books } = collect();
  books.forEach((book) => applyStatus(book, "not_started"));
  shelves.forEach((shelf) => applyStatus(shelf, status, label));
  renderTable([], message);
}

let loadSequence = 0;

async function loadStatuses() {
  const sequence = ++loadSequence;
  if (!document.querySelector("[data-reading-table]")) return;

  const session = await getSession();
  if (sequence !== loadSequence) return;
  if (!session) {
    renderUnavailable("signed_out", "Sign in to track", "Sign in to see what you have out.");
    return;
  }

  const { data, error } = await supabase
    .from("book_status")
    .select("book_id, status")
    .eq("user_id", session.user.id);

  if (sequence !== loadSequence) return;
  if (error) {
    renderUnavailable("error", "Status unavailable", "Your place could not be loaded just now.");
    return;
  }

  const statusMap = new Map();
  (data || []).forEach((entry) => {
    if (entry?.book_id) statusMap.set(entry.book_id, entry.status || "not_started");
  });
  render(statusMap);
}

window.addEventListener("DOMContentLoaded", () => {
  loadStatuses();
  onSessionChange(() => {
    loadStatuses();
  });
  window.addEventListener("tbr-updated", () => {
    if (loadedStatuses) render(loadedStatuses);
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) loadStatuses();
  });
  window.addEventListener("course-rows-updated", () => {
    loadStatuses();
  });
});
