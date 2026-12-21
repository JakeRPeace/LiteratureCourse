// Keep the original per-reader keys so choices from before account sync survive.
const pending = "pending:";
const conflict = { onConflict: "user_id,book_id" };

export function isCoverUrl(url) {
  return typeof url === "string" && (/^\/covers\/[\w-]+\.(jpg|jpeg|png|webp|avif)$/i.test(url)
    || url.startsWith("https://covers.openlibrary.org/b/"));
}

export function coverStore(client, user) {
  const prefix = `book-cover:${user.id}:`;
  const guest = user.email === "guest@literaturecourse.com";
  const choices = new Map();
  const unsaved = new Set();
  const table = () => client.from("book_cover_preferences");
  const row = id => ({ user_id: user.id, book_id: id, cover_url: choices.get(id) || null });

  function readCache() {
    try {
      for (const key of Object.keys(localStorage)) {
        if (!key.startsWith(prefix)) continue;
        const id = key.slice(prefix.length);
        const raw = localStorage.getItem(key) || "";
        const url = raw.startsWith(pending) ? raw.slice(pending.length) : raw;
        if (!id || (url && !isCoverUrl(url))) continue;
        choices.set(id, url);
        if (raw.startsWith(pending)) unsaved.add(id);
      }
    } catch {
      // Private browsing may disable storage. Account sync can still work.
    }
  }

  function cache(id) {
    const url = choices.get(id);
    try {
      if (unsaved.has(id)) localStorage.setItem(prefix + id, pending + url);
      else if (url) localStorage.setItem(prefix + id, url);
      else localStorage.removeItem(prefix + id);
      return true;
    } catch {
      return false;
    }
  }

  // Serialize writes from rapid toggles. A response for an earlier choice
  // must never clear a newer pending change, including an explicit AI reset.
  let queue = Promise.resolve();
  function enqueue(task) {
    const result = queue.then(task);
    queue = result.catch(() => {});
    return result;
  }

  async function flush() {
    if (!unsaved.size) return;
    const rows = Array.from(unsaved, row);
    const { error } = await table().upsert(rows, conflict);
    if (error) throw error;
    for (const { book_id: id, cover_url: url } of rows) {
      if (choices.get(id) !== (url || "")) continue;
      unsaved.delete(id);
      cache(id);
    }
  }

  readCache();
  return {
    localOnly: guest,
    get: id => choices.get(id) || "",
    async save(id, url = "") {
      if (!id || (url && !isCoverUrl(url))) throw new Error("Invalid cover");
      choices.set(id, url);
      if (!guest) unsaved.add(id);
      const cached = cache(id);
      if (guest) {
        if (!cached) throw new Error("Storage unavailable");
        return;
      }
      return enqueue(flush);
    },
    async sync() {
      if (guest) return;
      return enqueue(async () => {
        await flush();
        const { data, error } = await table().select("book_id,cover_url").eq("user_id", user.id);
        if (error) throw error;
        const remote = new Set();
        for (const { book_id: id, cover_url: url } of data) {
          remote.add(id);
          if (unsaved.has(id) || (url !== null && !isCoverUrl(url))) continue;
          choices.set(id, url || "");
          cache(id);
        }
        // Import old browser choices only for books with no account preference.
        // A null URL is an explicit choice and wins over a stale jacket.
        const missing = [...choices.keys()].filter(id => !remote.has(id) && !unsaved.has(id));
        if (missing.length) {
          const { error } = await table().upsert(missing.map(row), { ...conflict, ignoreDuplicates: true });
          if (error) throw error;
        }
      });
    }
  };
}
