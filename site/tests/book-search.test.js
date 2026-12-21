import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { GET } from "../src/pages/api/book-search";
import { checkRateLimit, getAuthUser } from "../src/lib/api-guards";

vi.mock("../src/lib/api-guards", () => ({ getAuthUser: vi.fn(), checkRateLimit: vi.fn() }));

function search(title) {
  const url = new URL("http://localhost/api/book-search");
  url.searchParams.set("title", title);
  return GET({ request: new Request(url), url });
}

beforeEach(() => {
  getAuthUser.mockResolvedValue({ id: "reader" });
  checkRateLimit.mockReturnValue({ allowed: true });
  vi.stubGlobal("fetch", vi.fn());
});
afterEach(() => vi.unstubAllGlobals());

it("checks sign-in, title and rate limits before contacting Open Library", async () => {
  getAuthUser.mockResolvedValueOnce(null);
  expect((await search("Dune")).status).toBe(401);
  expect((await search("   ")).status).toBe(400);
  expect((await search("a".repeat(161))).status).toBe(400);
  checkRateLimit.mockReturnValue({ allowed: false, retryAfter: 20 });
  const response = await search("Dune");
  expect(response.status).toBe(429);
  expect(response.headers.get("Retry-After")).toBe("20");
  expect(fetch).not.toHaveBeenCalled();
});

it("uses a title query and only returns work metadata, with or without cover art", async () => {
  fetch.mockResolvedValue(Response.json({ docs: [
    { key: "/works/OL1W", title: "A & B", author_name: ["A", "B"], first_publish_year: 1999, cover_i: 123 },
    { key: "/works/OL2W", title: "No cover" },
    { key: "not a work", title: "Bad record" }
  ] }));
  const response = await search("A & B");
  expect(fetch.mock.calls[0][0].searchParams.get("title")).toBe("A & B");
  expect(await response.json()).toEqual({ books: [
    { id: "/works/OL1W", title: "A & B", author: "A, B", year: 1999,
      coverUrl: "https://covers.openlibrary.org/b/id/123-M.jpg?default=false" },
    { id: "/works/OL2W", title: "No cover", author: "", coverUrl: "" }
  ] });
});

it("distinguishes unavailable search from no matches", async () => {
  fetch.mockResolvedValueOnce(new Response(null, { status: 503 })).mockResolvedValueOnce(Response.json({ docs: [] }));
  expect((await search("Dune")).status).toBe(502);
  expect(await (await search("Dune")).json()).toEqual({ books: [] });
});
