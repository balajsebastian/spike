import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { useTranslation } from "react-i18next";
import type { ThemeColors } from "@/features/settings/types";
import { FONTS } from "@/shared/fonts";

interface Props {
  /** Minutes left while snoozed, otherwise null. */
  snoozedMinutesLeft: number | null;
  /** Whether an alarm is active and can be snoozed. */
  canSnooze: boolean;
  snoozeMinutes: number;
  theme: ThemeColors;
  onSnooze: () => void;
  onCancelSnooze: () => void;
}

/** "Snooze 5 min" while alarming, "Snoozed 3 min · tap to cancel" while snoozed. */
export function SnoozeControl({ snoozedMinutesLeft, canSnooze, snoozeMinutes, theme, onSnooze, onCancelSnooze }: Props) {
  const { t } = useTranslation();

  if (snoozedMinutesLeft !== null) {
    return (
      <TouchableOpacity
        activeOpacity={0.7}
        style={[styles.snoozed, { backgroundColor: theme.surface, borderColor: theme.border }]}
        onPress={onCancelSnooze}
      >
        <Text style={[styles.snoozedText, { color: theme.textSecondary }]}>
          {t("monitor.snoozed", { count: snoozedMinutesLeft })}
        </Text>
      </TouchableOpacity>
    );
  }

  if (!canSnooze) return null;

  // The one primary action on the monitor: off-white on dark, ink on light.
  return (
    <TouchableOpacity activeOpacity={0.8} style={[styles.button, { backgroundColor: theme.text }]} onPress={onSnooze}>
      <Text style={[styles.buttonText, { color: theme.onPrimary }]}>{t("monitor.snooze", { count: snoozeMinutes })}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    marginTop: 24,
    height: 48,
    paddingHorizontal: 24,
    borderRadius: 12,
    borderCurve: "continuous",
    justifyContent: "center",
  },
  buttonText: {
    fontFamily: FONTS.medium,
    fontSize: 16,
  },
  snoozed: {
    marginTop: 24,
    marginHorizontal: 24,
    height: 48,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    justifyContent: "center",
  },
  snoozedText: {
    fontFamily: FONTS.regular,
    fontSize: 15,
    textAlign: "center",
  },
});
