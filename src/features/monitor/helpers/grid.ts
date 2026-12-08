import { LINE_HEIGHT_RATIO, MAX_READING_FONT, READING_SIDE_PADDING, readingWidthEm } from "./layout";

export type Orientation = "portrait" | "landscape";

export type ElementId = "reading" | "status" | "trend" | "clock";

export const ELEMENT_IDS: readonly ElementId[] = ["reading", "status", "trend", "clock"];

/** A rectangle on the monitor grid, in cells. */
export interface CellRect {
  col: number;
  row: number;
  w: number;
  h: number;
}

export interface GridLayout {
  version: 1;
  elements: Record<ElementId, CellRect>;
}

export const GRID: Record<Orientation, { cols: number; rows: number }> = {
  portrait: { cols: 6, rows: 12 },
  landscape: { cols: 12, rows: 6 },
};

/** Smallest size per element, so the reading and status always stay readable. */
export const MIN_SIZE: Record<Orientation, Record<ElementId, { w: number; h: number }>> = {
  portrait: {
    reading: { w: 4, h: 3 },
    status: { w: 3, h: 1 },
    trend: { w: 4, h: 2 },
    clock: { w: 2, h: 1 },
  },
  landscape: {
    reading: { w: 5, h: 3 },
    status: { w: 4, h: 1 },
    trend: { w: 4, h: 2 },
    clock: { w: 3, h: 1 },
  },
};

export function rectsOverlap(a: CellRect, b: CellRect): boolean {
  return a.col < b.col + b.w && b.col < a.col + a.w && a.row < b.row + b.h && b.row < a.row + a.h;
}

/** Whole cells, inside the grid, at least the element's minimum size. */
export function isRectValid(rect: CellRect, id: ElementId, orientation: Orientation): boolean {
  const { cols, rows } = GRID[orientation];
  const min = MIN_SIZE[orientation][id];
  const values = [rect.col, rect.row, rect.w, rect.h];
  if (!values.every((v) => Number.isInteger(v))) return false;
  if (rect.col < 0 || rect.row < 0) return false;
  if (rect.w < min.w || rect.h < min.h) return false;
  return rect.col + rect.w <= cols && rect.row + rect.h <= rows;
}

/** The clock and trend line can be turned off in Settings; the reading and status always show. */
export const OPTIONAL_IDS: readonly ElementId[] = ["clock", "trend"];

/** The elements turned off in Settings. */
export function hiddenElements(settings: { showClock: boolean; showTrendLine: boolean }): ElementId[] {
  const hidden: ElementId[] = [];
  if (!settings.showClock) hidden.push("clock");
  if (!settings.showTrendLine) hidden.push("trend");
  return hidden;
}

/** Every rect on the grid, and no two shown elements overlapping. `hidden` elements may overlap anything. */
function isLayoutValid(layout: GridLayout, orientation: Orientation, hidden: readonly ElementId[]): boolean {
  for (let i = 0; i < ELEMENT_IDS.length; i++) {
    const id = ELEMENT_IDS[i];
    if (!isRectValid(layout.elements[id], id, orientation)) return false;
    if (hidden.includes(id)) continue;
    for (let j = i + 1; j < ELEMENT_IDS.length; j++) {
      const other = ELEMENT_IDS[j];
      if (!hidden.includes(other) && rectsOverlap(layout.elements[id], layout.elements[other])) return false;
    }
  }
  return true;
}

/**
 * The saved layout to draw with the current Settings, or null for the automatic one. An element turned
 * back on may now sit on another one: then the automatic layout shows until the layout is edited.
 */
export function layoutForMonitor(
  layout: GridLayout | null,
  orientation: Orientation,
  hidden: readonly ElementId[],
): GridLayout | null {
  return layout && isLayoutValid(layout, orientation, hidden) ? layout : null;
}

function toRect(value: unknown): CellRect | null {
  if (typeof value !== "object" || value === null) return null;
  const { col, row, w, h } = value as Record<string, unknown>;
  if ([col, row, w, h].some((v) => typeof v !== "number")) return null;
  return { col: col as number, row: row as number, w: w as number, h: h as number };
}

/** A stored value as a complete, valid layout, or null (the automatic layout). */
export function sanitizeGridLayout(value: unknown, orientation: Orientation): GridLayout | null {
  if (typeof value !== "object" || value === null) return null;
  const { version, elements } = value as Record<string, unknown>;
  if (version !== 1 || typeof elements !== "object" || elements === null) return null;
  const rects = {} as Record<ElementId, CellRect>;
  for (const id of ELEMENT_IDS) {
    const rect = toRect((elements as Record<string, unknown>)[id]);
    if (!rect) return null;
    rects[id] = rect;
  }
  const layout: GridLayout = { version: 1, elements: rects };
  // Stored layouts may have an element that was off when they were saved sitting under another one.
  return isLayoutValid(layout, orientation, OPTIONAL_IDS) ? layout : null;
}

function overlapsAny(rect: CellRect, id: ElementId, elements: Record<ElementId, CellRect>, ignore: readonly ElementId[]): boolean {
  return ELEMENT_IDS.some((other) => other !== id && !ignore.includes(other) && rectsOverlap(rect, elements[other]));
}

/** A free place for a hidden element: where it is, else the first spot that fits its size, else its minimum size. */
function placeHidden(
  elements: Record<ElementId, CellRect>,
  id: ElementId,
  ignore: readonly ElementId[],
  orientation: Orientation,
): CellRect | null {
  const current = elements[id];
  if (!overlapsAny(current, id, elements, ignore)) return current;
  const { cols, rows } = GRID[orientation];
  const min = MIN_SIZE[orientation][id];
  for (const size of [{ w: current.w, h: current.h }, min]) {
    for (let row = 0; row + size.h <= rows; row++) {
      for (let col = 0; col + size.w <= cols; col++) {
        const rect = { col, row, ...size };
        if (!overlapsAny(rect, id, elements, ignore)) return rect;
      }
    }
  }
  return null;
}

/**
 * The layout with one rect changed, or null when not allowed. `hidden` elements are off in Settings: they
 * never block the change. Each is moved to a free spot if one is left, so it shows when turned back on.
 */
function withRect(
  layout: GridLayout,
  id: ElementId,
  rect: CellRect,
  orientation: Orientation,
  hidden: readonly ElementId[],
): GridLayout | null {
  if (!isRectValid(rect, id, orientation)) return null;
  const elements = { ...layout.elements, [id]: rect };
  if (overlapsAny(rect, id, elements, hidden)) return null;
  // Each hidden element ignores the ones not placed yet.
  for (let i = 0; i < hidden.length; i++) {
    const other = hidden[i];
    if (other === id) continue;
    elements[other] = placeHidden(elements, other, hidden.slice(i + 1), orientation) ?? elements[other];
  }
  return { version: 1, elements };
}

/** The layout with one element moved, or null when the move is not allowed. */
export function moveRect(
  layout: GridLayout,
  id: ElementId,
  col: number,
  row: number,
  orientation: Orientation,
  hidden: readonly ElementId[] = [],
): GridLayout | null {
  return withRect(layout, id, { ...layout.elements[id], col, row }, orientation, hidden);
}

/** The layout with one element resized from its top-left corner, or null when not allowed. */
export function resizeRect(
  layout: GridLayout,
  id: ElementId,
  w: number,
  h: number,
  orientation: Orientation,
  hidden: readonly ElementId[] = [],
): GridLayout | null {
  return withRect(layout, id, { ...layout.elements[id], w, h }, orientation, hidden);
}

const DEFAULT_LAYOUT: Record<Orientation, GridLayout> = {
  portrait: {
    version: 1,
    elements: {
      clock: { col: 1, row: 0, w: 4, h: 1 },
      reading: { col: 0, row: 2, w: 6, h: 4 },
      status: { col: 1, row: 6, w: 4, h: 1 },
      trend: { col: 0, row: 8, w: 6, h: 3 },
    },
  },
  landscape: {
    version: 1,
    elements: {
      clock: { col: 4, row: 0, w: 4, h: 1 },
      reading: { col: 0, row: 1, w: 6, h: 3 },
      status: { col: 1, row: 4, w: 4, h: 1 },
      trend: { col: 6, row: 1, w: 6, h: 4 },
    },
  },
};

/** The automatic layout expressed in cells: where the editor starts when nothing is saved. */
export function defaultGridLayout(orientation: Orientation): GridLayout {
  const { elements } = DEFAULT_LAYOUT[orientation];
  return {
    version: 1,
    elements: {
      reading: { ...elements.reading },
      status: { ...elements.status },
      trend: { ...elements.trend },
      clock: { ...elements.clock },
    },
  };
}

/** A rectangle on screen, in points. */
export interface Frame {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The space the grid covers: the safe area minus the Snooze band and, while one shows, the warnings band. */
export function gridArea(
  screen: { width: number; height: number },
  insets: { top: number; bottom: number; left: number; right: number },
  snoozeBand: number,
  warningBand: number,
): Frame {
  return {
    x: insets.left,
    y: insets.top,
    width: Math.max(0, screen.width - insets.left - insets.right),
    height: Math.max(0, screen.height - insets.top - insets.bottom - snoozeBand - warningBand),
  };
}

/** Each element's rectangle in points, from its cells. */
export function gridFrames(layout: GridLayout, area: Frame, orientation: Orientation): Record<ElementId, Frame> {
  const { cols, rows } = GRID[orientation];
  const cellWidth = area.width / cols;
  const cellHeight = area.height / rows;
  const frames = {} as Record<ElementId, Frame>;
  for (const id of ELEMENT_IDS) {
    const { col, row, w, h } = layout.elements[id];
    frames[id] = { x: area.x + col * cellWidth, y: area.y + row * cellHeight, width: w * cellWidth, height: h * cellHeight };
  }
  return frames;
}

/** The largest reading (number and arrow column) that fits the frame, capped like the automatic layout. */
export function readingFontForFrame(frame: Frame, unit: "mgdl" | "mmol"): number {
  const byWidth = (frame.width - READING_SIDE_PADDING) / readingWidthEm(unit);
  const byHeight = frame.height / LINE_HEIGHT_RATIO;
  return Math.max(0, Math.floor(Math.min(MAX_READING_FONT, byWidth, byHeight)));
}

/** One line of text filling the frame's height, never below `min`. */
export function lineFontForFrame(frame: Frame, min: number): number {
  return Math.max(min, Math.floor(frame.height / 1.4));
}

/** Warnings never take more than this share of the screen, so the reading stays readable while one shows. */
const WARNING_BAND_SHARE = 0.3;

export function warningBandLimit(screenHeight: number): number {
  return Math.floor(screenHeight * WARNING_BAND_SHARE);
}

// Geist Mono advance width, in em.
const MONO_CHAR_EM = 0.6;
const CLOCK_SIDE_PADDING = 16;
const CLOCK_MIN_FONT = 12;

/** The clock fills its frame's height, but shrinks so the whole time ("12:34 AM") fits the width. */
export function clockFontForFrame(frame: Frame, text: string): number {
  const byWidth = Math.floor((frame.width - CLOCK_SIDE_PADDING) / (Math.max(1, text.length) * MONO_CHAR_EM));
  return Math.max(CLOCK_MIN_FONT, Math.min(lineFontForFrame(frame, CLOCK_MIN_FONT), byWidth));
}
