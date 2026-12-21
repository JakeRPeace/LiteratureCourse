import { afterEach, expect, it, vi } from "vitest";
import { bookPath, loadShelf, moveBook, sameBook } from "../public/scripts/tbr-store.js";

afterEach(() => vi.unstubAllGlobals());

it("opens saved works inside the library without changing existing course links", () => {
  const work = { id: "/works/OL893414W", title: "Dune" };
  const system = { id: "11.01", path: "/book/a-course-book" };
  const custom = { id: "custom-1", path: "/book/user?book_id=custom-1" };
  expect(bookPath(work)).toBe("/book/tbr?work=OL893414W");
  expect(bookPath(system)).toBe(system.path);
  expect(bookPath(custom)).toBe(custom.path);
  expect(bookPath({ ...work, path: "https://openlibrary.org/works/OL893414W" })).toBe(bookPath(work));
  expect(bookPath({ id: "/works/OL1W?other=1" })).toBe("/#tbr");
});

it("moves a single book in either direction without mutating the saved order", () => {
  const books = ["A", "B", "C"];
  expect(moveBook(books, 0, 2)).toEqual(["B", "C", "A"]);
  expect(moveBook(books, 2, 0)).toEqual(["C", "A", "B"]);
  expect(moveBook(books, 0, -1)).toBe(books);
  expect(moveBook(books, 2, 3)).toBe(books);
  expect(books).toEqual(["A", "B", "C"]);
});

it("matches a course book to the same work online without merging namesakes", () => {
  const book = { id: "11.01", title: "Dune", author: "Frank Herbert" };
  const online = { id: "/works/OL893414W", title: " DUNE ", author: "Frank  Herbert" };
  expect(sameBook(book, online)).toBe(true);
  expect(sameBook(book, { ...online, author: "Another author" })).toBe(false);
  expect(sameBook(book, { ...online, author: "" })).toBe(false);
  expect(sameBook(book, { ...book, title: "Corrected title" })).toBe(true);
});

it("keeps guest lists local and separate from signed-in readers", async () => {
  const data = new Map();
  vi.stubGlobal("localStorage", { getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) });
  const guest = { id: "guest", email: "guest@literaturecourse.com" };
  const shelf = await loadShelf(null, guest);
  await shelf.save([{ title: "Dune" }]);
  expect((await loadShelf(null, guest)).books).toEqual([{ title: "Dune" }]);
  expect((await loadShelf(null, { ...guest, id: "other" })).books).toEqual([]);
});

it("only falls back to this browser for a missing table, never a failed read", async () => {
  vi.stubGlobal("localStorage", { getItem: () => null });
  const table = {
    select() { return this; }, eq() { return this; },
    maybeSingle: vi.fn().mockResolvedValueOnce({ error: { code: "PGRST205" } })
      .mockResolvedValueOnce({ error: new Error("offline") })
  };
  const client = { from: () => table };
  expect((await loadShelf(client, { id: "reader" })).localOnly).toBe(true);
  await expect(loadShelf(client, { id: "reader" })).rejects.toThrow("offline");
});

it("imports a local shelf once and checks the saved revision on later edits", async () => {
  const initial = [{ title: "Dune" }];
  const storage = { getItem: () => JSON.stringify(initial), removeItem: vi.fn() };
  vi.stubGlobal("localStorage", storage);
  const table = {
    select() { return this; },
    eq: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    maybeSingle: async () => ({ data: null }),
    single: vi.fn().mockResolvedValueOnce({ data: { revision: 1 } })
      .mockResolvedValueOnce({ data: { revision: 2 } })
      .mockResolvedValueOnce({ error: new Error("conflict") })
  };
  const shelf = await loadShelf({ from: () => table }, { id: "reader" });
  expect(table.insert).toHaveBeenCalledWith({ user_id: "reader", books: initial });
  expect(storage.removeItem).toHaveBeenCalledWith("tbr:reader");
  await shelf.save([]);
  expect(table.update).toHaveBeenCalledWith({ revision: 2, books: [] });
  expect(table.eq).toHaveBeenCalledWith("revision", 1);
  await expect(shelf.save(initial)).rejects.toThrow("conflict");
  expect(table.eq).toHaveBeenCalledWith("revision", 2);
});
