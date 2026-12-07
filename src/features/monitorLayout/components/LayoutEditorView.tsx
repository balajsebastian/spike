import { useState, type ReactNode } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { FONTS } from "@/shared/fonts";
import { formatGlucose, type Settings, type ThemeColors } from "@/features/settings/types";
import { GlucoseDisplay } from "@/features/monitor/components/GlucoseDisplay";
import { TrendLine } from "@/features/monitor/components/TrendLine";
import { Clock } from "@/features/monitor/components/Clock";
import { SNOOZE_HEIGHT } from "@/features/monitor/helpers/layout";
import { formatDelta } from "@/features/monitor/helpers/delta";
import { getRangeColor } from "@/features/monitor/helpers/range";
import {
  ELEMENT_IDS,
  GRID,
  gridArea,
  gridFrames,
  lineFontForFrame,
  readingFontForFrame,
  type ElementId,
  type Frame,
  type GridLayout,
  type Orientation,
} from "@/features/monitor/helpers/grid";
import { SAMPLE_DELTA_MGDL, SAMPLE_MINUTES_AGO, sampleHistory, sampleReading } from "../helpers/sampleReading";
import { EditableElement } from "./EditableElement";

const NO_INSETS = { top: 0, bottom: 0, left: 0, right: 0 };
const DOT_SIZE = 3;
const TREND_INSET = 16;
// The blink never runs in the editor.
const STILL = new Animated.Value(1);

interface Props {
  layout: GridLayout;
  orientation: Orientation;
  settings: Settings;
  theme: ThemeColors;
  now: number;
  onMove: (id: ElementId, col: number, row: number) => boolean;
  onResize: (id: ElementId, w: number, h: number) => boolean;
  onReset: () => void;
  onCancel: () => void;
  onDone: () => void;
}

function BarButton({ label, onPress, primary, theme }: { label: string; onPress: () => void; primary?: boolean; theme: ThemeColors }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.barButton,
        primary && { backgroundColor: theme.text },
        pressed && { opacity: 0.6 },
      ]}
    >
      <Text style={[styles.barButtonText, { color: primary ? theme.onPrimary : theme.textSecondary }]}>{label}</Text>
    </Pressable>
  );
}

/** The monitor as a grid of cells with a sample reading, where each element can be moved and resized. */
export function LayoutEditorView({
  layout,
  orientation,
  settings,
  theme,
  now,
  onMove,
  onResize,
  onReset,
  onCancel,
  onDone,
}: Props) {
  const { t } = useTranslation();
  const [box, setBox] = useState<{ width: number; height: number } | null>(null);

  // Same shape as the monitor: the grid sits above the Snooze band.
  const area = gridArea(box ?? { width: 0, height: 0 }, NO_INSETS, settings.snoozeEnabled ? SNOOZE_HEIGHT : 0, 0);
  const { cols, rows } = GRID[orientation];
  const cell = { width: area.width / cols, height: area.height / rows };
  const frames = gridFrames(layout, area, orientation);
  const reading = sampleReading(now);

  const content: Record<ElementId, (frame: Frame) => ReactNode> = {
    reading: (frame) => (
      <GlucoseDisplay
        value={formatGlucose(reading.valueMgdl, settings.unit)}
        trendArrow={reading.trendArrow}
        delta={settings.showDelta ? formatDelta(SAMPLE_DELTA_MGDL, settings.unit) : null}
        color={getRangeColor(reading.valueMgdl, settings, theme, theme.text)}
        fontSize={readingFontForFrame(frame, settings.unit)}
        opacity={STILL}
      />
    ),
    status: (frame) => {
      const fontSize = lineFontForFrame(frame, 16);
      return (
        <Text
          style={[styles.status, { fontSize, lineHeight: Math.round(fontSize * 1.3), color: theme.textTertiary }]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={16 / fontSize}
          allowFontScaling={false}
        >
          {t("monitor.minutesAgo", { count: SAMPLE_MINUTES_AGO })}
        </Text>
      );
    },
    clock: (frame) => <Clock fontSize={lineFontForFrame(frame, 12)} theme={theme} />,
    trend: (frame) => (
      <TrendLine
        readings={sampleHistory(now)}
        windowMinutes={settings.trendWindowHours * 60}
        width={Math.max(0, frame.width - 2 * TREND_INSET)}
        height={Math.max(0, frame.height - TREND_INSET)}
        now={now}
        settings={settings}
        theme={theme}
      />
    ),
  };

  const hidden: Record<ElementId, boolean> = {
    reading: false,
    status: false,
    clock: !settings.showClock,
    trend: !settings.showTrendLine,
  };

  return (
    <View style={[styles.fill, { backgroundColor: theme.background }]}>
      <StatusBar hidden />
      <SafeAreaView style={styles.fill}>
        <View style={styles.bar}>
          <BarButton label={t("layoutEditor.reset")} onPress={onReset} theme={theme} />
          <View style={styles.barEnd}>
            <BarButton label={t("common.cancel")} onPress={onCancel} theme={theme} />
            <BarButton label={t("common.done")} onPress={onDone} primary theme={theme} />
          </View>
        </View>
        <View style={styles.hints}>
          {[t("layoutEditor.dragHint"), t("layoutEditor.rotateHint"), t("layoutEditor.warningsHint")].map((hint) => (
            <Text key={hint} style={[styles.hint, { color: theme.textTertiary }]} numberOfLines={2}>
              {hint}
            </Text>
          ))}
        </View>

        <View
          style={styles.fill}
          onLayout={(event) => {
            const { width, height } = event.nativeEvent.layout;
            setBox({ width, height });
          }}
        >
          {box && (
            <>
              {Array.from({ length: (cols + 1) * (rows + 1) }, (_, i) => (
                <View
                  key={i}
                  pointerEvents="none"
                  style={[
                    styles.dot,
                    {
                      left: area.x + (i % (cols + 1)) * cell.width - DOT_SIZE / 2,
                      top: area.y + Math.floor(i / (cols + 1)) * cell.height - DOT_SIZE / 2,
                      backgroundColor: theme.textTertiary,
                    },
                  ]}
                />
              ))}

              {ELEMENT_IDS.map((id) => (
                <EditableElement
                  key={id}
                  id={id}
                  rect={layout.elements[id]}
                  area={area}
                  cell={cell}
                  orientation={orientation}
                  dimmed={hidden[id]}
                  offLabel={t("layoutEditor.offInSettings")}
                  theme={theme}
                  onMove={onMove}
                  onResize={onResize}
                >
                  {content[id](frames[id])}
                </EditableElement>
              ))}

              {settings.snoozeEnabled && (
                <View style={[styles.snoozeBand, { top: area.y + area.height }]} pointerEvents="none">
                  <View style={[styles.snoozeSample, { borderColor: theme.border }]}>
                    <Text style={[styles.snoozeText, { color: theme.textTertiary }]}>
                      {t("monitor.snooze", { count: settings.snoozeMinutes })}
                    </Text>
                  </View>
                </View>
              )}
            </>
          )}
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  barEnd: {
    flexDirection: "row",
    gap: 8,
  },
  barButton: {
    height: 36,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderCurve: "continuous",
    justifyContent: "center",
  },
  barButtonText: {
    fontFamily: FONTS.medium,
    fontSize: 15,
  },
  hints: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
    gap: 2,
  },
  hint: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    lineHeight: 16,
  },
  dot: {
    position: "absolute",
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    opacity: 0.3,
  },
  status: {
    fontFamily: FONTS.mono,
    paddingHorizontal: 12,
  },
  snoozeBand: {
    position: "absolute",
    left: 0,
    right: 0,
    height: SNOOZE_HEIGHT,
    alignItems: "center",
    justifyContent: "flex-end",
    paddingBottom: 8,
  },
  snoozeSample: {
    height: 48,
    paddingHorizontal: 24,
    borderRadius: 12,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    justifyContent: "center",
  },
  snoozeText: {
    fontFamily: FONTS.medium,
    fontSize: 16,
  },
});
