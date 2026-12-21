function normalized(text) {
  return text.trim().replace(/\s+/g, " ").toLowerCase();
}

export function sameBook(a, b) {
  return a.id === b.id || Boolean(a.author && b.author &&
    normalized(a.title) === normalized(b.title) && normalized(a.author) === normalized(b.author));
}

// Course entries retain their guides. A saved work only needs its stable
// Open Library identifier in the URL, even after the reader reorders it.
export function bookPath(book) {
  if (book.path?.startsWith("/book/")) return book.path;
  const work = /^\/works\/(OL\d+W)$/.exec(book.id)?.[1];
  return work ? `/book/tbr?work=${work}` : "/#tbr";
}

export function moveBook(books, from, to) {
  if (!books[from] || !books[to] || from === to) return books;
  const next = books.slice();
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

// Guest credentials are shared. Keep guest selections in this browser only.
export async function loadShelf(client, user) {
  const key = `tbr:${user.id}`;
  const local = () => JSON.parse(localStorage.getItem(key) || "[]");
  const guest = user.email === "guest@literaturecourse.com";
  const { data, error } = guest ? {} : await client.from("tbr_shelves")
    .select("books,revision").eq("user_id", user.id).maybeSingle();

  // A deployment can precede the schema update. Never treat a connection
  // failure as an empty shelf or overwrite an existing remote list.
  if (guest || ["PGRST205", "42P01"].includes(error?.code)) {
    return {
      books: local(), localOnly: true,
      async save(books) { localStorage.setItem(key, JSON.stringify(books)); }
    };
  }
  if (error) throw error;

  let revision = data?.revision;
  const shelf = {
    books: data?.books ?? local(),
    async save(books) {
      const table = client.from("tbr_shelves");
      const query = revision
        ? table.update({ books, revision: revision + 1 }).eq("user_id", user.id).eq("revision", revision)
        : table.insert({ books, user_id: user.id });
      const result = await query.select("revision").single();
      if (result.error) throw result.error;
      revision = result.data.revision;
    }
  };
  if (!data && shelf.books.length) {
    await shelf.save(shelf.books);
    localStorage.removeItem(key);
  }
  return shelf;
}
