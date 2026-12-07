import { useState, type ReactNode } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import type { GlucoseReading } from "@/shared/types";
import { FONTS } from "@/shared/fonts";
import type { Settings, ThemeColors } from "@/features/settings/types";
import type { ReadingDisplay } from "../helpers/display";
import { GlucoseDisplay } from "./GlucoseDisplay";
import { TrendLine } from "./TrendLine";
import { SnoozeControl } from "./SnoozeControl";
import { CredentialsNotice } from "./CredentialsNotice";
import { Clock } from "./Clock";
import { CLOCK_HEIGHT, SNOOZE_HEIGHT } from "../helpers/layout";
import {
  gridArea,
  gridFrames,
  lineFontForFrame,
  readingFontForFrame,
  warningBandLimit,
  type Frame,
  type GridLayout,
  type Orientation,
} from "../helpers/grid";

/** A layout the user arranged for the orientation the phone is in. */
export interface CustomMonitorLayout {
  layout: GridLayout;
  orientation: Orientation;
}

const NO_INSETS = { top: 0, bottom: 0, left: 0, right: 0 };

const STATUS_MIN_FONT = 16;
const TREND_INSET = 16;

interface Props {
  display: ReadingDisplay;
  /** Number and chart side by side (landscape with the trend line). */
  split: boolean;
  columnWidth: number | null;
  readingFontSize: number;
  status: { text: string; color?: string };
  /** Formatted change over the last 5 minutes, shown under the arrow; null hides it. */
  delta: string | null;
  blinkOpacity: Animated.Value;
  /** Opacity of the black night-mode overlay (0 = off). */
  nightDim: number;
  trend: { readings: GlucoseReading[]; windowMinutes: number; width: number; height: number } | null;
  now: number;
  /** Where the clock sits (the top safe-area inset), or null when it's off. */
  clockTop: number | null;
  settings: Settings;
  theme: ThemeColors;
  snooze: { minutesLeft: number | null; canSnooze: boolean } | null;
  error: string | null;
  /** "Volume is at 10%…", or null when it's loud enough. */
  volumeWarning: string | null;
  credentialsRejected: "invalid" | "locked" | null;
  onSnooze: () => void;
  onCancelSnooze: () => void;
  onLoginAgain: () => void;
  /** Null keeps the automatic layout. */
  custom: CustomMonitorLayout | null;
}

export function MonitorView({
  display,
  split,
  columnWidth,
  readingFontSize,
  status,
  delta,
  blinkOpacity,
  nightDim,
  trend,
  now,
  clockTop,
  settings,
  theme,
  snooze,
  error,
  volumeWarning,
  credentialsRejected,
  onSnooze,
  onCancelSnooze,
  onLoginAgain,
  custom,
}: Props) {
  // Measured, because warnings come and go and wrap to different heights.
  const [warningBand, setWarningBand] = useState(0);
  // The space inside this screen's own safe area: on iOS that excludes the floating tab bar too,
  // which the window size and the root insets don't know about.
  const [box, setBox] = useState<{ width: number; height: number } | null>(null);

  const snoozeControl = snooze && (
    <SnoozeControl
      snoozedMinutesLeft={snooze.minutesLeft}
      canSnooze={snooze.canSnooze}
      snoozeMinutes={settings.snoozeMinutes}
      theme={theme}
      onSnooze={onSnooze}
      onCancelSnooze={onCancelSnooze}
    />
  );

  const warnings = (
    <>
      {error && !credentialsRejected && <Text style={[styles.error, { color: theme.low }]}>{error}</Text>}

      {volumeWarning && (
        <Text style={[styles.volumeWarning, { color: theme.high }]} allowFontScaling={false}>
          {volumeWarning}
        </Text>
      )}

      {credentialsRejected && (
        <CredentialsNotice reason={credentialsRejected} theme={theme} onLoginAgain={onLoginAgain} />
      )}
    </>
  );

  // Dims everything, light theme included; touches go through to the snooze button underneath.
  const overlay = nightDim > 0 && <View pointerEvents="none" style={[styles.nightOverlay, { opacity: nightDim }]} />;

  if (custom) {
    const snoozeBand = snooze ? SNOOZE_HEIGHT : 0;
    // A long error can't push the reading off: the band stops growing at its limit and clips.
    const bandLimit = warningBandLimit(box?.height ?? 0);
    const area = gridArea(box ?? { width: 0, height: 0 }, NO_INSETS, snoozeBand, Math.min(warningBand, bandLimit));
    const frames = gridFrames(custom.layout, area, custom.orientation);
    const statusFont = lineFontForFrame(frames.status, STATUS_MIN_FONT);

    return (
      <View style={[styles.fill, { backgroundColor: theme.background }]}>
        <StatusBar hidden />

        <SafeAreaView style={styles.fill}>
          <View
            style={styles.fill}
            onLayout={(event) => {
              const { width, height } = event.nativeEvent.layout;
              setBox({ width, height });
            }}
          >
            {box && (
              <>
                <Placed frame={frames.reading}>
                  <GlucoseDisplay
                    value={display.value}
                    trendArrow={display.trendArrow}
                    delta={delta}
                    color={display.color}
                    fontSize={readingFontForFrame(frames.reading, settings.unit)}
                    opacity={blinkOpacity}
                  />
                </Placed>

                <Placed frame={frames.status}>
                  <Text
                    style={[
                      styles.placedStatus,
                      {
                        fontSize: statusFont,
                        lineHeight: Math.round(statusFont * 1.3),
                        color: status.color ?? theme.textTertiary,
                      },
                    ]}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={STATUS_MIN_FONT / statusFont}
                    allowFontScaling={false}
                  >
                    {status.text}
                  </Text>
                </Placed>

                {/* Turned off in Settings: not drawn, and its cells stay empty so nothing else moves. */}
                {clockTop !== null && (
                  <Placed frame={frames.clock}>
                    <Clock fitTo={frames.clock} theme={theme} />
                  </Placed>
                )}

                {trend && (
                  <Placed frame={frames.trend}>
                    <TrendLine
                      readings={trend.readings}
                      windowMinutes={trend.windowMinutes}
                      width={Math.max(0, frames.trend.width - 2 * TREND_INSET)}
                      height={Math.max(0, frames.trend.height - TREND_INSET)}
                      now={now}
                      settings={settings}
                      theme={theme}
                    />
                  </Placed>
                )}
              </>
            )}

            <View style={styles.bottomBands}>
              {/* Warnings get a band of their own above Snooze; the grid shrinks while one shows. */}
              <View
                style={[styles.warningBand, { maxHeight: bandLimit }]}
                onLayout={(event) => setWarningBand(Math.ceil(event.nativeEvent.layout.height))}
              >
                {warnings}
              </View>
              {snoozeControl && <View style={styles.snoozeBand}>{snoozeControl}</View>}
            </View>
          </View>
        </SafeAreaView>

        {overlay}
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.background },
        // Centers everything in the space under the clock.
        clockTop !== null && { paddingTop: clockTop + CLOCK_HEIGHT },
      ]}
    >
      <StatusBar hidden />

      {clockTop !== null && <Clock top={clockTop} theme={theme} />}

      <View style={split ? styles.splitRow : styles.stacked}>
        <View style={split ? [styles.splitColumn, { width: columnWidth ?? undefined }] : styles.stacked}>
          <GlucoseDisplay
            value={display.value}
            trendArrow={display.trendArrow}
            delta={delta}
            color={display.color}
            fontSize={readingFontSize}
            opacity={blinkOpacity}
            status={status.text}
            statusColor={status.color ?? theme.textTertiary}
          />
        </View>

        {trend && (
          <View style={split ? [styles.splitColumn, { width: columnWidth ?? undefined }] : styles.trendBelow}>
            <TrendLine {...trend} now={now} settings={settings} theme={theme} />
          </View>
        )}
      </View>

      {snoozeControl}

      {warnings}

      {overlay}
    </View>
  );
}

/** Centers an element in its cells. */
function Placed({ frame, children }: { frame: Frame; children: ReactNode }) {
  return (
    <View
      style={[styles.placed, { left: frame.x, top: frame.y, width: frame.width, height: frame.height }]}
      pointerEvents="box-none"
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  placed: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  placedStatus: {
    fontFamily: FONTS.mono,
    paddingHorizontal: 12,
  },
  bottomBands: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
  },
  warningBand: {
    alignSelf: "stretch",
    alignItems: "center",
    overflow: "hidden",
  },
  snoozeBand: {
    height: SNOOZE_HEIGHT,
    justifyContent: "flex-end",
    paddingBottom: 8,
  },
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  stacked: {
    alignItems: "center",
  },
  splitRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  splitColumn: {
    alignItems: "center",
  },
  trendBelow: {
    marginTop: 24,
  },
  nightOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "#000",
  },
  error: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 20,
    paddingHorizontal: 20,
    textAlign: "center",
  },
  volumeWarning: {
    fontFamily: FONTS.medium,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 16,
    paddingHorizontal: 20,
    textAlign: "center",
  },
});
