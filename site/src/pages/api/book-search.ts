import type { APIRoute } from "astro";
import { z } from "zod";
import { checkRateLimit, getAuthUser } from "../../lib/api-guards";

const work = z.object({
  key: z.string().regex(/^\/works\/OL\d+W$/),
  title: z.string().trim().min(1).max(500),
  author_name: z.array(z.string()).optional(),
  cover_i: z.number().int().positive().optional(),
  first_publish_year: z.number().int().optional()
});

export const GET: APIRoute = async ({ request, url }) => {
  const user = await getAuthUser(request);
  if (!user) return Response.json({ error: "Sign in to search." }, { status: 401 });
  const title = url.searchParams.get("title")?.trim();
  if (!title || title.length > 160) {
    return Response.json({ error: "Enter a title up to 160 characters." }, { status: 400 });
  }

  const { allowed, retryAfter } = checkRateLimit(`book-search:${user.id}`, { limit: 30, windowMs: 60_000 });
  if (!allowed) {
    return Response.json({ error: "Please wait a moment before searching again." }, {
      status: 429, headers: { "Retry-After": String(retryAfter) }
    });
  }

  const search = new URL("https://openlibrary.org/search.json");
  search.search = new URLSearchParams({
    title, fields: "key,title,author_name,first_publish_year,cover_i", limit: "8"
  }).toString();

  try {
    const response = await fetch(search, {
      headers: { "User-Agent": "LiteratureCourse/1.0 (https://lit.peaces.lol/)" },
      signal: AbortSignal.timeout(8000)
    });
    if (!response.ok) throw new Error("Lookup failed");
    const { docs } = await response.json();
    if (!Array.isArray(docs)) throw new Error("Invalid results");
    const books = docs.flatMap((doc) => {
      const parsed = work.safeParse(doc);
      if (!parsed.success) return [];
      const { key, title, author_name, first_publish_year, cover_i } = parsed.data;
      return [{
        id: key, title, author: author_name?.slice(0, 3).join(", ") || "",
        year: first_publish_year,
        coverUrl: cover_i ? `https://covers.openlibrary.org/b/id/${cover_i}-M.jpg?default=false` : ""
      }];
    });
    return Response.json({ books });
  } catch {
    return Response.json({ error: "Open Library is unavailable. Try again shortly." }, { status: 502 });
  }
};
