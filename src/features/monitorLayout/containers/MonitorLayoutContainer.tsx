import { useState } from "react";
import { useWindowDimensions } from "react-native";
import { router } from "expo-router";
import { useSettingsContext } from "@/features/settings/SettingsContext";
import { useNow } from "@/features/monitor/hooks/useNow";
import {
  defaultGridLayout,
  moveRect,
  resizeRect,
  type ElementId,
  type Orientation,
} from "@/features/monitor/helpers/grid";
import { LayoutEditorView } from "../components/LayoutEditorView";

const CLOCK_TICK_MS = 10_000;

/** Edits the layout for the orientation the phone is in; each orientation is saved on its own. */
export function MonitorLayoutContainer() {
  const { width, height } = useWindowDimensions();
  const orientation: Orientation = width > height ? "landscape" : "portrait";
  // Rotating mid-edit starts fresh on the other orientation's layout; the unsaved edit is dropped.
  return <OrientationEditor key={orientation} orientation={orientation} />;
}

function OrientationEditor({ orientation }: { orientation: Orientation }) {
  const { settings, theme, update } = useSettingsContext();
  const now = useNow(CLOCK_TICK_MS);
  const saved = settings.monitorLayout[orientation];
  // Starts from what the user sees on the monitor: their layout, or the automatic one in cells.
  const [layout, setLayout] = useState(() => saved ?? defaultGridLayout(orientation));
  const [isAutomatic, setIsAutomatic] = useState(saved === null);

  function onMove(id: ElementId, col: number, row: number): boolean {
    const next = moveRect(layout, id, col, row, orientation);
    if (!next) return false;
    setLayout(next);
    setIsAutomatic(false);
    return true;
  }

  function onResize(id: ElementId, w: number, h: number): boolean {
    const next = resizeRect(layout, id, w, h, orientation);
    if (!next) return false;
    setLayout(next);
    setIsAutomatic(false);
    return true;
  }

  function onReset() {
    setLayout(defaultGridLayout(orientation));
    setIsAutomatic(true);
  }

  function onDone() {
    update({ monitorLayout: { ...settings.monitorLayout, [orientation]: isAutomatic ? null : layout } });
    router.back();
  }

  return (
    <LayoutEditorView
      layout={layout}
      orientation={orientation}
      settings={settings}
      theme={theme}
      now={now}
      onMove={onMove}
      onResize={onResize}
      onReset={onReset}
      onCancel={() => router.back()}
      onDone={onDone}
    />
  );
}
