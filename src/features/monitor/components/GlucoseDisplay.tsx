import { Animated, StyleSheet, Text, View } from "react-native";
import { FONTS } from "@/shared/fonts";
import { LINE_BOX, trendColumnOffsets } from "../helpers/readingMetrics";

interface Props {
  /** Formatted value, or "--" when there is no fresh reading. */
  value: string;
  /** Hidden when there is no fresh reading. */
  trendArrow: string | null;
  /** Change over the last 5 minutes ("+5"), shown under the arrow. */
  delta: string | null;
  color: string;
  /** Shrinks on short screens (landscape) so everything below stays visible. */
  fontSize: number;
  opacity: Animated.Value;
  /** Left out when a custom layout places the status on its own. */
  status?: string;
  statusColor?: string;
}

// The arrow keeps its proportion to the number.
const TREND_ARROW_RATIO = 0.42;
// Big enough to read from the bed; "+0.7" in Geist Mono is about as wide as "↓↓" (helpers/layout.ts reserves that).
const DELTA_RATIO = 0.24;
// Large display figures sit a little tighter.
const READING_TRACKING = -0.03;

/** The big number + trend arrow, and "x min ago" / stale status under it (unless it's placed on its own). */
export function GlucoseDisplay({ value, trendArrow, delta, color, fontSize, opacity, status, statusColor }: Props) {
  const arrowSize = fontSize * TREND_ARROW_RATIO;
  const deltaSize = fontSize * DELTA_RATIO;
  // Every Text keeps its natural line box, so the offsets from the font's metrics land exactly.
  const { arrowTop, deltaTop } = trendColumnOffsets(fontSize, arrowSize, delta ? deltaSize : null);

  return (
    <>
      <Animated.View style={[styles.readingRow, { opacity }]}>
        <Text
          style={[
            styles.reading,
            { color, fontSize, lineHeight: fontSize * LINE_BOX, letterSpacing: fontSize * READING_TRACKING },
          ]}
          numberOfLines={1}
          allowFontScaling={false}
        >
          {value}
        </Text>
        {trendArrow && (
          // The arrow's top meets the digits' top and the delta sits on their baseline (centred without a delta).
          <View style={styles.trendColumn}>
            <Text
              style={[styles.trend, { color, fontSize: arrowSize, lineHeight: arrowSize * LINE_BOX, marginTop: arrowTop }]}
              allowFontScaling={false}
            >
              {trendArrow}
            </Text>
            {delta && deltaTop !== null && (
              <Text
                style={[
                  styles.delta,
                  {
                    color,
                    fontSize: deltaSize,
                    lineHeight: deltaSize * LINE_BOX,
                    marginTop: deltaTop - arrowTop - arrowSize * LINE_BOX,
                  },
                ]}
                numberOfLines={1}
                allowFontScaling={false}
              >
                {delta}
              </Text>
            )}
          </View>
        )}
      </Animated.View>
      {status !== undefined && (
        <Text style={[styles.status, { color: statusColor }]} allowFontScaling={false}>
          {status}
        </Text>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  readingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  // The size comes from the screen (helpers/layout.ts), so the text is never auto-shrunk
  // and ignores the system text size (Larger Text would push it past the screen edge).
  reading: {
    fontFamily: FONTS.semibold,
    // Android adds font padding above and below by default; the offsets assume none.
    includeFontPadding: false,
    fontVariant: ["tabular-nums"],
  },
  trendColumn: {
    alignSelf: "flex-start",
    marginLeft: 4,
    alignItems: "center",
  },
  trend: {
    fontFamily: FONTS.medium,
    includeFontPadding: false,
  },
  delta: {
    fontFamily: FONTS.monoMedium,
    includeFontPadding: false,
  },
  status: {
    fontFamily: FONTS.mono,
    fontSize: 20,
    lineHeight: 28,
    marginTop: 4,
  },
});
