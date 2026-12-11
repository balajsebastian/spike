import { describe, expect, it } from "@jest/globals";

import { getMonitorLayout, LINE_HEIGHT_RATIO, READING_SIDE_PADDING, readingWidthEm } from "../layout";

const NO_INSETS = { top: 0, bottom: 0, left: 0, right: 0 };
// An 11" iPad in landscape, in points.
const TABLET = { width: 1194, height: 834, insets: { top: 24, bottom: 20, left: 0, right: 0 } };

describe("getMonitorLayout reading size", () => {
  it("fills a tablet with the number when nothing else is shown", () => {
    const layout = getMonitorLayout({ ...TABLET, showTrend: false, reserveSnooze: false, showClock: false, unit: "mgdl" });
    expect(layout.readingFontSize).toBeGreaterThan(400);
  });

  it("still keeps the number inside the screen on a tablet", () => {
    for (const unit of ["mgdl", "mmol"] as const) {
      for (const showClock of [true, false]) {
        const layout = getMonitorLayout({ ...TABLET, showTrend: false, reserveSnooze: true, showClock, unit });
        expect(layout.readingFontSize * readingWidthEm(unit) + READING_SIDE_PADDING).toBeLessThanOrEqual(TABLET.width);
        expect(layout.readingFontSize * LINE_HEIGHT_RATIO).toBeLessThanOrEqual(TABLET.height);
      }
    }
  });

  it("keeps the number inside its column next to the trend line on a tablet", () => {
    const layout = getMonitorLayout({ ...TABLET, showTrend: true, reserveSnooze: true, showClock: true, unit: "mmol" });
    expect(layout.split).toBe(true);
    expect(layout.readingFontSize).toBeGreaterThan(180);
    expect(layout.readingFontSize * readingWidthEm("mmol") + READING_SIDE_PADDING).toBeLessThanOrEqual(layout.columnWidth!);
  });

  it("doesn't change a phone in portrait", () => {
    const layout = getMonitorLayout({ width: 390, height: 844, insets: NO_INSETS, showTrend: true, reserveSnooze: true, showClock: true, unit: "mgdl" });
    // The size phones get today, below the old 180 cap.
    expect(layout.readingFontSize).toBe(143);
  });
});
