import { GRID, MIN_SIZE, type CellRect, type ElementId, type Orientation } from "@/features/monitor/helpers/grid";

interface CellSize {
  width: number;
  height: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Where a dragged element lands: its start moved by the finger's travel, rounded to cells, kept on the grid. */
export function snapMove(
  start: CellRect,
  dx: number,
  dy: number,
  cell: CellSize,
  orientation: Orientation,
): { col: number; row: number } {
  const { cols, rows } = GRID[orientation];
  return {
    col: clamp(start.col + Math.round(dx / cell.width), 0, cols - start.w),
    row: clamp(start.row + Math.round(dy / cell.height), 0, rows - start.h),
  };
}

/** The size while dragging the corner handle: whole cells, never below the minimum or past the grid edge. */
export function snapResize(
  start: CellRect,
  id: ElementId,
  dx: number,
  dy: number,
  cell: CellSize,
  orientation: Orientation,
): { w: number; h: number } {
  const { cols, rows } = GRID[orientation];
  const min = MIN_SIZE[orientation][id];
  return {
    w: clamp(start.w + Math.round(dx / cell.width), min.w, cols - start.col),
    h: clamp(start.h + Math.round(dy / cell.height), min.h, rows - start.row),
  };
}
