import { expect, it } from "vitest";
import { catalogBookId, bookDirRe, categoryDirRe, compareCourseIds, courseDirRe, managementDirRe } from "../src/lib/course-paths.js";

it.each([["20-29", 20], ["100-109", 100], ["120-129", 120]])("recognizes all directories in area %s", (range, area) => {
  expect(`${range} Great Literature`.replace(courseDirRe, "")).toBe("Great Literature");
  expect(managementDirRe.test(`${area} Management`)).toBe(true);
  expect(categoryDirRe.exec(`${area + 1} Books`)[1]).toBe(String(area + 1));
  expect(bookDirRe.exec(`${area + 1}.04 Title`)[1]).toBe(`${area + 1}.04`);
  expect(bookDirRe.test(`${area + 1}.4 Title`)).toBe(false);
});

it("keeps the four speculative shelves together and other courses in numeric order", () => {
  const courses = ["110-119", "100-109", "20-29", "130-139", "10-19", "90-99", "120-129", "30-39"];
  expect(courses.sort(compareCourseIds)).toEqual([
    "10-19", "20-29", "100-109", "110-119", "120-129", "30-39", "90-99", "130-139"
  ]);
});

it("keeps the original book identifier when moving a book between shelves", () => {
  const oldId = catalogBookId("20-29 Old shelf", "21.01 The Hobbit");
  expect(oldId).toBe("20-29 Old shelf/21.01 The Hobbit");
  expect(catalogBookId("110-119 Fantasy", "111.02 The Hobbit", { catalog_id: oldId })).toBe(oldId);
});
