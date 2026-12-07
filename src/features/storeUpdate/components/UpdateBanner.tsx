import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Download, X } from "lucide-react-native";
import { FONTS } from "@/shared/fonts";
import type { ThemeColors } from "@/features/settings/types";

interface Props {
  theme: ThemeColors;
  top: number;
  onUpdate: () => void;
  onDismiss: () => void;
}

/** "A new version of Spike is available  [Update]  ×" */
export function UpdateBanner({ theme, top, onUpdate, onDismiss }: Props) {
  const { t } = useTranslation();

  return (
    <View style={[styles.banner, { top, backgroundColor: theme.surface, borderColor: theme.border }]}>
      <Download size={18} color={theme.textSecondary} strokeWidth={1.5} />
      <Text style={[styles.text, { color: theme.text }]} numberOfLines={2}>
        {t("storeUpdate.available")}
      </Text>
      <TouchableOpacity
        activeOpacity={0.8}
        style={[styles.button, { backgroundColor: theme.text }]}
        onPress={onUpdate}
        accessibilityRole="button"
      >
        <Text style={[styles.buttonText, { color: theme.onPrimary }]}>{t("storeUpdate.update")}</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={onDismiss} hitSlop={10} accessibilityRole="button" accessibilityLabel={t("storeUpdate.later")}>
        <X size={18} color={theme.textTertiary} strokeWidth={1.5} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: "absolute",
    left: 16,
    right: 16,
    maxWidth: 520,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingLeft: 16,
    paddingRight: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
  },
  text: {
    flex: 1,
    fontFamily: FONTS.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  button: {
    height: 32,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderCurve: "continuous",
    justifyContent: "center",
  },
  buttonText: {
    fontFamily: FONTS.medium,
    fontSize: 14,
  },
});
