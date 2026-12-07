import { describe, expect, it } from "@jest/globals";
import { snapMove, snapResize } from "../snap";

const cell = { width: 60, height: 50 };

describe("snapMove", () => {
  it("moves by whole cells, rounding the finger's travel", () => {
    expect(snapMove({ col: 1, row: 6, w: 4, h: 1 }, 35, -74, cell, "portrait")).toEqual({ col: 2, row: 5 });
  });

  it("stays inside the grid", () => {
    expect(snapMove({ col: 1, row: 6, w: 4, h: 1 }, 600, 900, cell, "portrait")).toEqual({ col: 2, row: 11 });
    expect(snapMove({ col: 1, row: 6, w: 4, h: 1 }, -600, -900, cell, "portrait")).toEqual({ col: 0, row: 0 });
  });
});

describe("snapResize", () => {
  it("stops at the element's minimum size", () => {
    expect(snapResize({ col: 0, row: 2, w: 6, h: 4 }, "reading", -500, -500, cell, "portrait")).toEqual({ w: 4, h: 3 });
  });

  it("stops at the grid edge", () => {
    expect(snapResize({ col: 1, row: 0, w: 4, h: 1 }, "clock", 500, 2000, cell, "portrait")).toEqual({ w: 5, h: 12 });
  });

  it("grows by whole cells", () => {
    expect(snapResize({ col: 1, row: 0, w: 4, h: 1 }, "clock", 20, 60, cell, "portrait")).toEqual({ w: 4, h: 2 });
  });
});
