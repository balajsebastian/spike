import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import * as Haptics from "expo-haptics";
import type { ThemeColors } from "@/features/settings/types";
import { FONTS } from "@/shared/fonts";
import type { CellRect, ElementId, Frame, Orientation } from "@/features/monitor/helpers/grid";
import { snapMove, snapResize } from "../helpers/snap";

const HANDLE_SIZE = 24;
/** Extra reach around the small handle, so it's easy to grab. */
const HANDLE_HIT_SLOP = 12;
const DIMMED_OPACITY = 0.25;

interface Props {
  id: ElementId;
  rect: CellRect;
  area: Frame;
  cell: { width: number; height: number };
  orientation: Orientation;
  /** Turned off in Settings: still owns its cells and can be moved, but drawn faded. */
  dimmed: boolean;
  offLabel: string;
  theme: ThemeColors;
  /** Returns false when the change is refused (overlap or off the grid). */
  onMove: (id: ElementId, col: number, row: number) => boolean;
  onResize: (id: ElementId, w: number, h: number) => boolean;
  children: ReactNode;
}

function sameRect(a: CellRect, b: CellRect): boolean {
  return a.col === b.col && a.row === b.row && a.w === b.w && a.h === b.h;
}

/** One element on the editor grid: drag it to move, drag the corner handle to resize. Both snap to cells. */
export function EditableElement({
  id,
  rect,
  area,
  cell,
  orientation,
  dimmed,
  offLabel,
  theme,
  onMove,
  onResize,
  children,
}: Props) {
  // While dragging, where the element would land; null when not dragging.
  const [preview, setPreview] = useState<CellRect | null>(null);
  // Gesture callbacks read these, so they always see the latest values.
  const startRef = useRef(rect);
  const previewRef = useRef<CellRect | null>(null);
  const latest = useRef({ rect, cell, orientation, onMove, onResize });
  useLayoutEffect(() => {
    latest.current = { rect, cell, orientation, onMove, onResize };
  });

  function showPreview(next: CellRect) {
    const current = previewRef.current ?? startRef.current;
    if (sameRect(current, next)) return;
    previewRef.current = next;
    setPreview(next);
    // A light tick for each cell crossed.
    Haptics.selectionAsync();
  }

  function begin() {
    startRef.current = latest.current.rect;
    previewRef.current = null;
  }

  function finish(commit: (target: CellRect) => boolean) {
    const target = previewRef.current;
    previewRef.current = null;
    setPreview(null);
    if (!target || sameRect(target, startRef.current)) return;
    // Refused: it snaps back to where it was.
    if (!commit(target)) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  }

  const move = usePanGesture({
    runOnJS: true,
    onActivate: begin,
    onUpdate: (event) => {
      const { cell: size, orientation: o } = latest.current;
      showPreview({ ...startRef.current, ...snapMove(startRef.current, event.translationX, event.translationY, size, o) });
    },
    onDeactivate: () => finish((target) => latest.current.onMove(id, target.col, target.row)),
  });

  const resize = usePanGesture({
    runOnJS: true,
    onActivate: begin,
    onUpdate: (event) => {
      const { cell: size, orientation: o } = latest.current;
      showPreview({ ...startRef.current, ...snapResize(startRef.current, id, event.translationX, event.translationY, size, o) });
    },
    onDeactivate: () => finish((target) => latest.current.onResize(id, target.w, target.h)),
  });

  const shown = preview ?? rect;
  const frame = {
    left: area.x + shown.col * cell.width,
    top: area.y + shown.row * cell.height,
    width: shown.w * cell.width,
    height: shown.h * cell.height,
  };
  const dragging = preview !== null;

  return (
    <>
      <GestureDetector gesture={move}>
        <View
          style={[
            styles.element,
            frame,
            // Opaque, so the grid dots only show in the free cells.
            { borderColor: dragging ? theme.text : theme.textSecondary, backgroundColor: theme.background },
          ]}
          accessibilityRole="adjustable"
        >
          <View style={[styles.content, dimmed && { opacity: DIMMED_OPACITY }]} pointerEvents="none">
            {children}
          </View>
          {dimmed && (
            <View style={styles.offLabelWrap} pointerEvents="none">
              <Text
                style={[styles.offLabel, { color: theme.textSecondary, backgroundColor: theme.raised }]}
                numberOfLines={1}
                allowFontScaling={false}
              >
                {offLabel}
              </Text>
            </View>
          )}
        </View>
      </GestureDetector>

      {/* A sibling, not a child, so a drag on it never also moves the element. */}
      <GestureDetector gesture={resize}>
        <View
          hitSlop={HANDLE_HIT_SLOP}
          style={[
            styles.handle,
            {
              left: frame.left + frame.width - HANDLE_SIZE,
              top: frame.top + frame.height - HANDLE_SIZE,
              backgroundColor: theme.text,
              borderColor: theme.background,
            },
          ]}
        />
      </GestureDetector>
    </>
  );
}

const styles = StyleSheet.create({
  element: {
    position: "absolute",
    borderWidth: 1,
    borderStyle: "dashed",
    borderRadius: 8,
    overflow: "hidden",
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  offLabelWrap: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
  },
  offLabel: {
    fontFamily: FONTS.mono,
    fontSize: 12,
    lineHeight: 16,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: "hidden",
  },
  handle: {
    position: "absolute",
    width: HANDLE_SIZE,
    height: HANDLE_SIZE,
    borderRadius: HANDLE_SIZE / 2,
    borderWidth: 2,
  },
});
