// Vertical metrics shared by Geist and Geist Mono (hhea, in em): every face has the same ascent,
// descent and cap height, so one set of numbers places the number, the arrow and the delta.
export const ASCENT = 1.005;
const DESCENT = 0.295;
/** Natural line box: what each Text gets with lineHeight = LINE_BOX × fontSize. */
export const LINE_BOX = ASCENT + DESCENT;
/** Digits sit on the baseline and reach the cap height. */
export const CAP_HEIGHT = 0.71;
// "→" in Geist Medium spans 0.044–0.666 em above the baseline.
const ARROW_TOP = 0.666;
const ARROW_CENTRE = (0.044 + 0.666) / 2;

/**
 * Where the arrow and the delta go, as distances from the top of the number's line box.
 * With a delta, the column spans the digits: the arrow's top on the digits' top, the delta on their baseline.
 * Without one, the arrow is centred on the digits.
 */
export function trendColumnOffsets(
  fontSize: number,
  arrowSize: number,
  deltaSize: number | null,
): { arrowTop: number; deltaTop: number | null } {
  const baseline = ASCENT * fontSize;
  const digitsTop = baseline - CAP_HEIGHT * fontSize;

  if (deltaSize === null) {
    const digitsCentre = baseline - (CAP_HEIGHT / 2) * fontSize;
    return { arrowTop: digitsCentre - (ASCENT - ARROW_CENTRE) * arrowSize, deltaTop: null };
  }

  return {
    arrowTop: digitsTop - (ASCENT - ARROW_TOP) * arrowSize,
    deltaTop: baseline - ASCENT * deltaSize,
  };
}
