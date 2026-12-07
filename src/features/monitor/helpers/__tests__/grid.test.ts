import { describe, expect, it } from "@jest/globals";

import {
  defaultGridLayout,
  isRectValid,
  moveRect,
  rectsOverlap,
  resizeRect,
  sanitizeGridLayout,
  type GridLayout,
} from "../grid";

// A valid portrait layout used across the tests (6 × 12 grid).
const portrait: GridLayout = {
  version: 1,
  elements: {
    clock: { col: 1, row: 0, w: 4, h: 1 },
    reading: { col: 0, row: 2, w: 6, h: 4 },
    status: { col: 1, row: 6, w: 4, h: 1 },
    trend: { col: 0, row: 8, w: 6, h: 3 },
  },
};

describe("rectsOverlap", () => {
  it("is true for rects that share cells", () => {
    expect(rectsOverlap({ col: 0, row: 0, w: 2, h: 2 }, { col: 1, row: 1, w: 2, h: 2 })).toBe(true);
  });

  it("is false for rects that only touch edges", () => {
    expect(rectsOverlap({ col: 0, row: 0, w: 2, h: 2 }, { col: 2, row: 0, w: 2, h: 2 })).toBe(false);
  });
});

describe("isRectValid", () => {
  it("accepts a reading at its portrait minimum", () => {
    expect(isRectValid({ col: 0, row: 0, w: 4, h: 3 }, "reading", "portrait")).toBe(true);
  });

  it("rejects a reading below 4 × 3 in portrait", () => {
    expect(isRectValid({ col: 0, row: 0, w: 3, h: 3 }, "reading", "portrait")).toBe(false);
  });

  it("rejects a rect that runs past the last column", () => {
    expect(isRectValid({ col: 3, row: 0, w: 4, h: 3 }, "reading", "portrait")).toBe(false);
  });

  it("rejects fractional cells", () => {
    expect(isRectValid({ col: 0, row: 0, w: 4.5, h: 3 }, "reading", "portrait")).toBe(false);
  });

  it("uses the landscape minimum for landscape", () => {
    expect(isRectValid({ col: 0, row: 0, w: 4, h: 3 }, "reading", "landscape")).toBe(false);
    expect(isRectValid({ col: 0, row: 0, w: 5, h: 3 }, "reading", "landscape")).toBe(true);
  });
});

describe("sanitizeGridLayout", () => {
  it("keeps a valid layout", () => {
    expect(sanitizeGridLayout(portrait, "portrait")).toEqual(portrait);
  });

  it.each([
    ["null", null],
    ["a string", "x"],
    ["a missing element", { version: 1, elements: { ...portrait.elements, clock: undefined } }],
    ["another version", { ...portrait, version: 2 }],
    [
      "overlapping elements",
      { version: 1, elements: { ...portrait.elements, status: { col: 1, row: 5, w: 4, h: 1 } } },
    ],
    ["an element below its minimum", { version: 1, elements: { ...portrait.elements, status: { col: 0, row: 6, w: 2, h: 1 } } }],
  ])("drops %s", (_name, value) => {
    expect(sanitizeGridLayout(value, "portrait")).toBeNull();
  });
});

describe("moveRect", () => {
  it("refuses to move onto another element", () => {
    expect(moveRect(portrait, "status", 0, 8, "portrait")).toBeNull();
  });

  it("moves only the element asked for, without changing the original", () => {
    const moved = moveRect(portrait, "status", 1, 7, "portrait");
    expect(moved?.elements.status).toEqual({ col: 1, row: 7, w: 4, h: 1 });
    expect(moved?.elements.reading).toEqual(portrait.elements.reading);
    expect(portrait.elements.status).toEqual({ col: 1, row: 6, w: 4, h: 1 });
  });

  it("refuses to move off the grid", () => {
    expect(moveRect(portrait, "status", 3, 6, "portrait")).toBeNull();
  });
});

describe("resizeRect", () => {
  it("refuses to shrink the reading below its minimum", () => {
    expect(resizeRect(portrait, "reading", 3, 3, "portrait")).toBeNull();
  });

  it("refuses to grow into another element", () => {
    expect(resizeRect(portrait, "clock", 4, 3, "portrait")).toBeNull();
  });

  it("resizes into free cells", () => {
    expect(resizeRect(portrait, "clock", 4, 2, "portrait")?.elements.clock).toEqual({ col: 1, row: 0, w: 4, h: 2 });
  });
});

describe("defaultGridLayout", () => {
  it.each(["portrait", "landscape"] as const)("is valid in %s", (orientation) => {
    const layout = defaultGridLayout(orientation);
    expect(sanitizeGridLayout(layout, orientation)).toEqual(layout);
  });
});
