import { describe, expect, it } from "@jest/globals";
import { ASCENT, CAP_HEIGHT, LINE_BOX, trendColumnOffsets } from "../readingMetrics";

// Arrow glyph ("→" in Geist Medium): from 0.044 em to 0.666 em above the baseline.
const ARROW_GLYPH = { bottom: 0.044, top: 0.666 };

describe("trendColumnOffsets", () => {
  const font = 160;
  const arrow = font * 0.42;
  const delta = font * 0.24;

  it("puts the delta on the same baseline as the number", () => {
    const { arrowTop, deltaTop } = trendColumnOffsets(font, arrow, delta);
    const numberBaseline = ASCENT * font;
    expect(deltaTop! + ASCENT * delta).toBeCloseTo(numberBaseline);
    expect(arrowTop).toBeGreaterThanOrEqual(0);
  });

  it("lines the arrow's top up with the top of the digits when the delta shows", () => {
    const { arrowTop } = trendColumnOffsets(font, arrow, delta);
    const digitsTop = (ASCENT - CAP_HEIGHT) * font;
    expect(arrowTop + (ASCENT - ARROW_GLYPH.top) * arrow).toBeCloseTo(digitsTop);
  });

  it("keeps the arrow and the delta apart", () => {
    const { arrowTop, deltaTop } = trendColumnOffsets(font, arrow, delta);
    const arrowGlyphBottom = arrowTop + (ASCENT - ARROW_GLYPH.bottom) * arrow;
    const deltaGlyphTop = deltaTop! + (ASCENT - CAP_HEIGHT) * delta;
    expect(deltaGlyphTop - arrowGlyphBottom).toBeGreaterThan(0.1 * font);
  });

  it("centres the arrow on the digits when there is no delta", () => {
    const { arrowTop, deltaTop } = trendColumnOffsets(font, arrow, null);
    const digitsCentre = (ASCENT - CAP_HEIGHT / 2) * font;
    const arrowCentre = arrowTop + (ASCENT - (ARROW_GLYPH.top + ARROW_GLYPH.bottom) / 2) * arrow;
    expect(arrowCentre).toBeCloseTo(digitsCentre);
    expect(deltaTop).toBeNull();
  });

  it("fits inside the number's line box", () => {
    const { deltaTop } = trendColumnOffsets(font, arrow, delta);
    expect(deltaTop! + LINE_BOX * delta).toBeLessThanOrEqual(LINE_BOX * font);
  });
});
