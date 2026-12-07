import { StyleSheet, Text } from "react-native";
import type { ThemeColors } from "@/features/settings/types";
import { FONTS } from "@/shared/fonts";
import { useMinuteClock } from "../hooks/useMinuteClock";
import { formatTimeOfDay, uses24HourClock } from "../helpers/clock";

interface Props {
  /** The automatic layout pins it under the top inset; a custom layout places it in its own frame instead. */
  top?: number;
  fontSize?: number;
  theme: ThemeColors;
}

const DEFAULT_FONT_SIZE = 32;
const LINE_HEIGHT_RATIO = 1.25;

/** The time of day at the top of the monitor; the status bar (and its clock) is hidden there. */
export function Clock({ top, fontSize = DEFAULT_FONT_SIZE, theme }: Props) {
  const now = useMinuteClock();

  return (
    <Text
      style={[
        styles.clock,
        top !== undefined && { position: "absolute", top: top + 8 },
        { fontSize, lineHeight: Math.round(fontSize * LINE_HEIGHT_RATIO), color: theme.textSecondary },
      ]}
      numberOfLines={1}
      allowFontScaling={false}
    >
      {formatTimeOfDay(now, uses24HourClock())}
    </Text>
  );
}

const styles = StyleSheet.create({
  clock: {
    alignSelf: "center",
    fontFamily: FONTS.mono,
  },
});
