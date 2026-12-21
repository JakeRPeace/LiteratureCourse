import { getSession } from "./session-store.js";
import { buildCover } from "./book-dom.js";
import { bookLook } from "./book-look.js";
import { sameBook } from "./tbr-store.js";

export function setupSearch({ add, contains, courseBook }) {
  const dialog = document.querySelector("[data-book-search]");
  const form = dialog.querySelector("form");
  const input = form.querySelector("input");
  const results = dialog.querySelector("[data-results]");
  const note = dialog.querySelector("[data-search-note]");
  let timer;
  let controller;

  function appendResult(book, source) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "book-result";
    const info = document.createElement("span");
    const title = document.createElement("strong");
    title.textContent = book.title;
    info.append(title, [book.author, book.year, source].filter(Boolean).join(" · "));
    button.disabled = contains(book);
    button.append(buildCover({ ...book, look: bookLook(book.title, book.author) }), info,
      button.disabled ? "Added" : "+ Add");
    button.onclick = async () => {
      button.disabled = true;
      if (await add(book)) dialog.close();
      else {
        note.textContent = "Couldn’t add this book. Check your list and try again.";
        button.disabled = false;
      }
    };
    results.append(button);
  }

  async function search(title, local, signal) {
    note.textContent = "Searching Open Library…";
    try {
      const session = await getSession();
      const response = await fetch(`/api/book-search?title=${encodeURIComponent(title)}`, {
        headers: { Authorization: `Bearer ${session.access_token}` }, signal
      });
      const data = await response.json();
      if (signal.aborted) return;
      if (!response.ok) {
        note.textContent = data.error;
        return;
      }
      const seen = [...local];
      for (const book of data.books) {
        if (seen.some((entry) => sameBook(entry, book))) continue;
        seen.push(book);
        appendResult(book, "Open Library");
      }
      note.textContent = results.childElementCount ? "" : "No matches. Try a shorter title.";
    } catch {
      if (!signal.aborted) note.textContent = "Search failed. Check your connection and try again.";
    }
  }

  function update(immediate = false) {
    clearTimeout(timer);
    controller?.abort();
    results.replaceChildren();
    const title = input.value.trim();
    note.textContent = title ? "" : "Search your courses and Open Library.";
    if (!title) return;
    const local = Array.from(document.querySelectorAll("[data-course-row] a[data-book-row]"), courseBook)
      .filter((book) => book.title.toLowerCase().includes(title.toLowerCase())).slice(0, 4);
    local.forEach((book) => appendResult(book, "Your courses"));
    controller = new AbortController();
    timer = setTimeout(() => search(title, local, controller.signal), immediate ? 0 : 550);
  }

  document.querySelector("[data-add-book]").onclick = () => {
    form.reset();
    update();
    dialog.showModal();
  };
  dialog.querySelector("[data-close-search]").onclick = () => dialog.close();
  dialog.onclose = () => {
    clearTimeout(timer);
    controller?.abort();
  };
  input.oninput = () => update();
  form.onsubmit = (event) => {
    event.preventDefault();
    update(true);
  };
}
