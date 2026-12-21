import { supabase } from "./supabase.js";
import { coverStore, isCoverUrl } from "./cover-store.js";
import { onSessionChange } from "./session-store.js";

let session;
const picker = document.querySelector("[data-cover-picker]");
const widget = document.querySelector("[data-book-status]");
const message = picker?.querySelector("[role=status]");

const syncWarning = "Cover sync paused. We’ll retry when you reconnect or return.";
let preferences;
function savedUrl(id) {
  return preferences?.get(id) || "";
}

// Both server-rendered tiles and client-built books start with the illustration.
// Only a reader who chose a jacket needs to load an image.
export function applyCover(cover) {
  const id = cover.dataset.coverId;
  const url = savedUrl(id);
  const current = cover.querySelector("img");
  if (current?.getAttribute("src") === url) return;
  current?.remove();
  if (!url) return;
  const img = new Image();
  img.alt = "";
  img.loading = "lazy";
  img.decoding = "async";
  img.onload = () => {
    if (img.naturalWidth <= 1) img.onerror();
  };
  img.onerror = () => {
    img.remove();
    if (cover.classList.contains("book-cover--hero") && savedUrl(id) === url) {
      message.textContent = "Cover unavailable. Showing the AI cover.";
      selectButton("ai");
    }
  };
  img.src = url;
  cover.append(img);
}

function selectButton(source) {
  picker?.querySelectorAll("button").forEach((button) => {
    button.setAttribute("aria-pressed", String(source === button.dataset.source));
  });
}

function refresh() {
  document.querySelectorAll("[data-cover-id]").forEach(applyCover);
  if (!picker) return;
  const id = widget.dataset.bookId;
  picker.hidden = !session || !id;
  selectButton(savedUrl(id) ? "library" : "ai");
}

async function libraryUrl({ bookId, title, author, cover }, signal) {
  if (isCoverUrl(cover)) {
    return cover;
  }
  const response = await fetch("/api/book-covers", {
    method: "POST",
    signal,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
    body: JSON.stringify({ books: [{ book_id: bookId, title, author }] })
  });
  if (!response.ok) throw new Error("Lookup failed");
  const { covers } = await response.json();
  return covers[0]?.cover_url;
}

let pending;
picker?.addEventListener("click", async (event) => {
  const button = event.target.closest("button");
  if (!button || !session) return;
  pending?.abort();
  const controller = new AbortController();
  pending = controller;
  const id = widget.dataset.bookId;
  let url;
  message.textContent = "";
  if (button.dataset.source === "library") {
    message.textContent = "Finding cover…";
    try {
      url = await libraryUrl(widget.dataset, controller.signal);
      if (controller.signal.aborted) return;
      if (!isCoverUrl(url)) {
        message.textContent = "No Open Library cover found for this book.";
        return;
      }
      const image = new Image();
      image.src = url;
      await image.decode();
      if (image.naturalWidth <= 1) throw new Error("Missing cover");
    } catch {
      if (!controller.signal.aborted) message.textContent = "Couldn’t load this cover. Try again later.";
      return;
    }
  }
  if (controller.signal.aborted) return;
  message.textContent = "";
  try {
    const saved = preferences.save(id, url);
    refresh();
    await saved;
  } catch {
    if (controller.signal.aborted) return;
    message.textContent = preferences.localOnly
      ? "This browser couldn’t save your cover choice."
      : syncWarning;
  }
});

async function sync() {
  const store = preferences;
  if (!store) return;
  try {
    await store.sync();
    if (preferences !== store) return;
    if (message?.textContent === syncWarning) message.textContent = "";
    refresh();
  } catch {
    // Keep the cached cover visible and retry on reconnect or return.
  }
}

onSessionChange((next) => {
  const changed = session?.user.id !== next?.user.id;
  session = next;
  if (!changed) return;
  pending?.abort();
  if (message) message.textContent = "";
  preferences = session && coverStore(supabase, session.user);
  refresh();
  void sync();
});
window.addEventListener("book-status-updated", refresh);
window.addEventListener("online", sync);
window.addEventListener("focus", sync);
window.addEventListener("pageshow", (event) => {
  if (event.persisted) void sync();
});
window.addEventListener("storage", (event) => {
  if (!session || !event.key?.startsWith(`book-cover:${session.user.id}:`)) return;
  preferences = coverStore(supabase, session.user);
  refresh();
});
