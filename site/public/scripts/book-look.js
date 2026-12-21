// Keep a book’s illustration identical in every list and on its details page.
const palettes = [
  ["#502844", "#ffe0de", "#f2908c"],
  ["#ffc49c", "#45202e", "#e55e38"],
  ["#254b44", "#ffefc1", "#a1c5a2"],
  ["#d9d0f7", "#2e2350", "#8b76c4"],
  ["#932437", "#ffefd2", "#fa967a"],
  ["#233b67", "#edf0ff", "#82a7e4"],
  ["#f2ce67", "#362232", "#e4804d"],
  ["#222029", "#fce3c7", "#c76c89"]
];

export function bookLook(title = "", author = "") {
  let hash = 0;
  for (const char of `${title}|${author}`) hash = (Math.imul(hash, 31) + char.codePointAt(0)) >>> 0;
  const index = hash % palettes.length;
  const [paper, ink, print] = palettes[index];
  const design = (hash >>> 10) % 8;
  const size = title.length > 40 ? 7 : title.length > 24 ? 9 : 11;
  return {
    style: `--jacket:${paper};--letter:${ink};--print:${print};--motif:${design * 100 / 7}%;--type-size:${size}cqw`
  };
}

export function shelfLooks(books = []) {
  return books.map((book) => bookLook(book.title, book.author));
}
