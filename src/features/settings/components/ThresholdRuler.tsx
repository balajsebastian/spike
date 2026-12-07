import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { FONTS } from "@/shared/fonts";
import { formatGlucose, type Settings, type ThemeColors } from "../types";
import { formatThreshold } from "../helpers/format";

// The ruler spans 40–300 mg/dL; Urgent High can go up to 400, past the end, where its zone is simply full.
const RULER_MIN = 40;
const RULER_MAX = 300;
const LABEL_WIDTH = 40;

export interface RulerThresholds {
  urgentLow: number;
  low: number;
  high: number;
  urgentHigh: number;
}

interface Props {
  thresholds: RulerThresholds;
  unit: Settings["unit"];
  theme: ThemeColors;
}

/**
 * The four thresholds as zones on one bar: the same target band as the trend chart, in the glucose colors.
 * It changes as the steppers below it move, so the order and the gaps between them are easy to see.
 */
export function ThresholdRuler({ thresholds, unit, theme }: Props) {
  const [width, setWidth] = useState(0);
  const { urgentLow, low, high, urgentHigh } = thresholds;
  const x = (mgdl: number) => ((Math.min(mgdl, RULER_MAX) - RULER_MIN) / (RULER_MAX - RULER_MIN)) * width;
  const zone = (from: number, to: number, color: string, opacity = 1) => ({
    left: x(from),
    width: Math.max(0, x(to) - x(from)),
    backgroundColor: color,
    opacity,
  });

  return (
    <View
      style={styles.ruler}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width - 2 * PADDING)}
      accessible
      accessibilityLabel={[urgentLow, low, high, urgentHigh].map((v) => formatThreshold(v, unit)).join(", ")}
    >
      <View style={[styles.bar, { backgroundColor: theme.raised }]}>
        {width > 0 && (
          <>
            <View style={[styles.zone, zone(RULER_MIN, urgentLow, theme.low)]} />
            <View style={[styles.zone, zone(urgentLow, low, theme.low, 0.45)]} />
            <View style={[styles.zone, zone(low, high, theme.textSecondary, 0.35)]} />
            <View style={[styles.zone, zone(high, urgentHigh, theme.high, 0.6)]} />
            <View style={[styles.zone, zone(urgentHigh, RULER_MAX, theme.low)]} />
          </>
        )}
      </View>
      {width > 0 && (
        <View style={styles.ticks}>
          {/* Urgent Low and Low are often close, so one reads to the left of its mark and the other to the right. */}
          <Tick text={formatGlucose(urgentLow, unit)} left={x(urgentLow) - LABEL_WIDTH} align="right" theme={theme} />
          <Tick text={formatGlucose(low, unit)} left={x(low) + 4} align="left" theme={theme} />
          <Tick text={formatGlucose(high, unit)} left={x(high) - LABEL_WIDTH / 2} align="center" theme={theme} />
          <Tick text={formatGlucose(urgentHigh, unit)} left={x(urgentHigh) - LABEL_WIDTH / 2} align="center" theme={theme} />
        </View>
      )}
    </View>
  );
}

function Tick({ text, left, align, theme }: { text: string; left: number; align: "left" | "center" | "right"; theme: ThemeColors }) {
  return (
    <Text style={[styles.tick, { left, textAlign: align, color: theme.textTertiary }]} numberOfLines={1}>
      {text}
    </Text>
  );
}

const PADDING = 16;

const styles = StyleSheet.create({
  ruler: {
    paddingHorizontal: PADDING,
    paddingTop: 16,
    paddingBottom: 12,
  },
  bar: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  zone: {
    position: "absolute",
    top: 0,
    bottom: 0,
  },
  ticks: {
    height: 16,
    marginTop: 8,
  },
  tick: {
    position: "absolute",
    width: LABEL_WIDTH,
    fontFamily: FONTS.mono,
    fontSize: 12,
    lineHeight: 16,
  },
});
