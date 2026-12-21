// Johnny.Decimal ranges grow past 90-99. Only the item suffix stays two digits.
export const courseDirRe = /^\d{2,}-\d{2,}\s+/;
export const managementDirRe = /^\d{2,}\sManagement$/;
export const categoryDirRe = /^(\d{2,})\s+/;
export const bookDirRe = /^(\d{2,}\.\d{2})\s+/;

// Public links, progress, covers and TBR entries all follow this identifier.
export function catalogBookId(course, folder, metadata) {
  return metadata?.catalog_id || `${course}/${folder}`;
}

// Keep the four shelves together where the combined course used to be.
const speculativeFiction = [20, 100, 110, 120];
function shelfPosition(id) {
  const area = parseInt(id, 10);
  const offset = speculativeFiction.indexOf(area);
  return offset === -1 ? area : speculativeFiction[0] + offset;
}

export function compareCourseIds(a, b) {
  return shelfPosition(a) - shelfPosition(b) || a.localeCompare(b, "en", { numeric: true });
}
