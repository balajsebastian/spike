import { StyleSheet, Text, View } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { FONTS } from "@/shared/fonts";
import type { ThemeColors } from "@/features/settings/types";

interface Props {
  icon: LucideIcon;
  title: string;
  body: string;
  /** In the high (amber) color, for the one rule that decides whether alarms work at all. */
  important?: boolean;
  theme: ThemeColors;
}

export const POINT_ICON_SIZE = 18;
export const POINT_PADDING = 16;
export const POINT_GAP = 12;

export function DisclaimerPoint({ icon: Icon, title, body, important, theme }: Props) {
  const accent = important ? theme.high : undefined;

  return (
    <View style={styles.point}>
      <View style={styles.icon}>
        <Icon size={POINT_ICON_SIZE} color={accent ?? theme.textTertiary} strokeWidth={1.5} />
      </View>
      <View style={styles.text}>
        <Text style={[styles.title, { color: accent ?? theme.text }]}>{title}</Text>
        <Text style={[styles.body, { color: theme.textSecondary }]}>{body}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  point: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: POINT_GAP,
    padding: POINT_PADDING,
  },
  // Lines the icon up with the title's first line.
  icon: {
    paddingTop: 2,
  },
  text: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontFamily: FONTS.medium,
    fontSize: 15,
    lineHeight: 22,
  },
  body: {
    fontFamily: FONTS.regular,
    fontSize: 14,
    lineHeight: 20,
  },
});
