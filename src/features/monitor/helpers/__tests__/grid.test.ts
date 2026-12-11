import { describe, expect, it } from "@jest/globals";

import { readingWidthEm } from "../layout";
import {
  clockFontForFrame,
  defaultGridLayout,
  warningBandLimit,
  gridArea,
  gridFrames,
  lineFontForFrame,
  readingFontForFrame,
  isRectValid,
  layoutForMonitor,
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

describe("gridFrames", () => {
  it("scales the layout with the area", () => {
    const frames = gridFrames(defaultGridLayout("portrait"), { x: 0, y: 0, width: 390, height: 700 }, "portrait");
    expect(frames.reading.x).toBeCloseTo(0);
    expect(frames.reading.y).toBeCloseTo((2 * 700) / 12);
    expect(frames.reading.width).toBeCloseTo(390);
    expect(frames.reading.height).toBeCloseTo((4 * 700) / 12);
  });

  it("keeps every frame inside a tablet-sized area", () => {
    const area = { x: 0, y: 0, width: 820, height: 1100 };
    const frames = gridFrames(defaultGridLayout("portrait"), area, "portrait");
    for (const frame of Object.values(frames)) {
      expect(frame.x).toBeGreaterThanOrEqual(0);
      expect(frame.y).toBeGreaterThanOrEqual(0);
      expect(frame.x + frame.width).toBeLessThanOrEqual(820 + 1e-6);
      expect(frame.y + frame.height).toBeLessThanOrEqual(1100 + 1e-6);
    }
  });

  it("ends above the snooze and warning bands", () => {
    const insets = { top: 0, bottom: 0, left: 0, right: 0 };
    const area = gridArea({ width: 390, height: 844 }, insets, 64, 120);
    expect(area.height).toBe(844 - 64 - 120);
    const frames = gridFrames(defaultGridLayout("portrait"), area, "portrait");
    for (const frame of Object.values(frames)) {
      expect(frame.y + frame.height).toBeLessThanOrEqual(844 - 64 - 120 + 1e-6);
    }
  });

  it("keeps the grid inside the safe area", () => {
    const area = gridArea({ width: 390, height: 844 }, { top: 47, bottom: 34, left: 0, right: 0 }, 64, 0);
    expect(area).toEqual({ x: 0, y: 47, width: 390, height: 844 - 47 - 34 - 64 });
  });
});

describe("readingFontForFrame", () => {
  it("fits an mmol/L reading in the frame width", () => {
    const font = readingFontForFrame({ x: 0, y: 0, width: 240, height: 200 }, "mmol");
    expect(font * readingWidthEm("mmol") + 40).toBeLessThanOrEqual(240);
    expect(font).toBeGreaterThan(0);
  });
});

describe("lineFontForFrame", () => {
  it("never goes below the minimum", () => {
    expect(lineFontForFrame({ x: 0, y: 0, width: 200, height: 10 }, 16)).toBe(16);
  });

  it("grows with the frame height", () => {
    expect(lineFontForFrame({ x: 0, y: 0, width: 200, height: 70 }, 16)).toBe(50);
  });
});

describe("warnings band", () => {
  it("keeps the reading readable when the warnings are very tall", () => {
    // A small phone on the nightstand, with a long error and the volume warning showing.
    const screen = { width: 667, height: 375 };
    const band = Math.min(1000, warningBandLimit(screen.height));
    const area = gridArea(screen, { top: 0, bottom: 0, left: 0, right: 0 }, 64, band);
    const frames = gridFrames(defaultGridLayout("landscape"), area, "landscape");
    expect(readingFontForFrame(frames.reading, "mmol")).toBeGreaterThanOrEqual(48);
  });
});

describe("clockFontForFrame", () => {
  it("fits a 12-hour time in a clock at its minimum width", () => {
    const frame = { x: 0, y: 0, width: 125, height: 44 };
    const font = clockFontForFrame(frame, "12:34 AM");
    expect(font * 8 * 0.6).toBeLessThanOrEqual(125);
  });

  it("follows the height when the width is ample", () => {
    expect(clockFontForFrame({ x: 0, y: 0, width: 400, height: 70 }, "12:34")).toBe(50);
  });
});

describe("hidden elements in the editor", () => {
  it("lets a visible element move onto a hidden one and finds the hidden one a free spot", () => {
    // The reading moves down onto the trend line, which is off.
    const next = moveRect(portrait, "reading", 0, 7, "portrait", ["trend"]);
    expect(next).not.toBeNull();
    expect(next!.elements.reading).toEqual({ col: 0, row: 7, w: 6, h: 4 });
    const trend = next!.elements.trend;
    expect(isRectValid(trend, "trend", "portrait")).toBe(true);
    for (const id of ["reading", "status", "clock"] as const) {
      expect(rectsOverlap(trend, next!.elements[id])).toBe(false);
    }
  });

  it("keeps a hidden element where it is when nothing covers it", () => {
    const next = moveRect(portrait, "clock", 0, 0, "portrait", ["trend"]);
    expect(next!.elements.trend).toEqual(portrait.elements.trend);
  });

  it("still blocks a move onto a visible element", () => {
    expect(moveRect(portrait, "reading", 0, 5, "portrait", ["trend"])).toBeNull();
  });

  it("never refuses a change because of a hidden element, even with no room left for it", () => {
    // The status moves to the middle of the landscape grid: no 4 × 2 spot is left for the trend line.
    const landscape: GridLayout = {
      version: 1,
      elements: {
        clock: { col: 4, row: 0, w: 4, h: 1 },
        reading: { col: 0, row: 1, w: 12, h: 3 },
        status: { col: 4, row: 4, w: 7, h: 2 },
        trend: { col: 0, row: 4, w: 4, h: 2 },
      },
    };
    const next = moveRect(landscape, "status", 2, 4, "landscape", ["trend"]);
    expect(next).not.toBeNull();
    expect(next!.elements.status).toEqual({ col: 2, row: 4, w: 7, h: 2 });
    // It stays where it was and is still stored.
    expect(next!.elements.trend).toEqual(landscape.elements.trend);
    expect(sanitizeGridLayout(next, "landscape")).toEqual(next);
  });

  it("still rejects a stored layout where the reading and status overlap", () => {
    const bad: GridLayout = {
      version: 1,
      elements: { ...portrait.elements, status: { col: 1, row: 5, w: 4, h: 1 } },
    };
    expect(sanitizeGridLayout(bad, "portrait")).toBeNull();
  });

  it("uses a saved layout only while the elements that show don't overlap", () => {
    const overlapping: GridLayout = {
      version: 1,
      elements: { ...portrait.elements, trend: { col: 0, row: 3, w: 6, h: 3 } },
    };
    expect(layoutForMonitor(overlapping, "portrait", ["trend"])).toEqual(overlapping);
    // The trend line was turned back on and now sits on the reading: the automatic layout shows instead.
    expect(layoutForMonitor(overlapping, "portrait", [])).toBeNull();
    expect(layoutForMonitor(portrait, "portrait", [])).toEqual(portrait);
  });

  it("returns a layout that is still valid when stored", () => {
    const next = moveRect(portrait, "reading", 0, 7, "portrait", ["trend"]);
    expect(sanitizeGridLayout(next, "portrait")).toEqual(next);
  });
});

describe("readingFontForFrame on tablets", () => {
  it("fills a big frame instead of stopping at a phone-sized maximum", () => {
    const frame = { x: 0, y: 0, width: 1100, height: 600 };
    const font = readingFontForFrame(frame, "mgdl");
    expect(font).toBeGreaterThan(400);
    expect(font * readingWidthEm("mgdl") + 40).toBeLessThanOrEqual(frame.width);
    expect(font * 1.25).toBeLessThanOrEqual(frame.height);
  });
});
