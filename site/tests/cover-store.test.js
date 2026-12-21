import { afterEach, expect, it, vi } from "vitest";
import { coverStore } from "../public/scripts/cover-store.js";

const user = { id: "reader" };
const url = "https://covers.openlibrary.org/b/id/123-M.jpg?default=false";
const id = "/works/OL1W";
const key = `book-cover:reader:${id}`;

function device(initial = {}) {
  const storage = { ...initial };
  Object.defineProperties(storage, {
    getItem: { value: key => storage[key] ?? null },
    setItem: { value: (key, value) => storage[key] = value },
    removeItem: { value: key => delete storage[key] }
  });
  vi.stubGlobal("localStorage", storage);
  return storage;
}

function database() {
  const records = new Map();
  const table = {
    select: () => ({
      eq: async (_, owner) => ({ data: [...records.values()].filter(row => row.user_id === owner) })
    }),
    async upsert(rows, { ignoreDuplicates }) {
      for (const row of rows) {
        const key = row.user_id + row.book_id;
        if (!ignoreDuplicates || !records.has(key)) records.set(key, row);
      }
      return {};
    }
  };
  return { from: () => table };
}

afterEach(() => vi.unstubAllGlobals());

it("imports browser-only covers, syncs other devices and protects an explicit AI reset", async () => {
  const db = database();
  device({ [key]: url, "book-cover:other:abc": "/covers/other.jpg" });
  await coverStore(db, user).sync();
  device();
  const second = coverStore(db, user);
  await second.sync();
  expect(second.get(id)).toBe(url);
  expect(second.get("abc")).toBe("");
  await second.save(id, "");
  const cache = device({ [key]: url });
  const first = coverStore(db, user);
  await first.sync();
  expect(first.get(id)).toBe("");
  expect(cache[key]).toBeUndefined();
  await second.sync();
  expect(second.get(id)).toBe("");
});

it("isolates accounts and keeps shared guests entirely local", async () => {
  const db = database();
  device();
  await coverStore(db, user).save(id, url);
  const guest = { id: "guest", email: "guest@literaturecourse.com" };
  await coverStore(null, guest).save(id, "/covers/local.jpg");
  expect(coverStore(null, guest).get(id)).toBe("/covers/local.jpg");
  const other = coverStore(db, { id: "other" });
  await other.sync();
  expect(other.get(id)).toBe("");
  await expect(other.save(id, "https://example.org/tracker")).rejects.toThrow();
});

it("retries failed changes after a reload, including a reset", async () => {
  const db = database();
  device();
  const account = coverStore(db, user);
  await account.save(id, url);
  vi.spyOn(db.from(), "upsert").mockResolvedValueOnce({ error: Error("Offline") });
  await expect(account.save(id, "")).rejects.toThrow("Offline");
  await coverStore(db, user).sync();
  device();
  const other = coverStore(db, user);
  await other.sync();
  expect(other.get(id)).toBe("");
});

it("preserves the last choice when a read and rapid toggles overlap", async () => {
  const db = database();
  device();
  const account = coverStore(db, user);
  await account.save(id, url);
  await Promise.all([account.sync(), account.save(id), account.save(id, "/covers/new.jpg")]);
  device();
  const other = coverStore(db, user);
  await other.sync();
  expect(other.get(id)).toBe("/covers/new.jpg");
});
