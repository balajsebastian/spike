import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useTranslation } from "react-i18next";
import type { LucideIcon } from "lucide-react-native";
import { FONTS } from "@/shared/fonts";
import type { ThemeColors } from "@/features/settings/types";
import { DisclaimerPoint } from "@/features/onboarding/components/DisclaimerPoint";

interface Props {
  items: { key: string; icon: LucideIcon; title: string; body: string }[];
  theme: ThemeColors;
  onOpenSettings: () => void;
  onClose: () => void;
}

export function WhatsNewView({ items, theme, onOpenSettings, onClose }: Props) {
  const { t } = useTranslation();

  return (
    <View style={[styles.container, { backgroundColor: theme.surface }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]} accessibilityRole="header">
          {t("whatsNew.title")}
        </Text>
      </View>

      <View style={styles.content}>
        <View>
          {items.map(({ key, icon, title, body }) => (
            <DisclaimerPoint key={key} icon={icon} title={title} body={body} theme={theme} />
          ))}
        </View>

        <View style={styles.buttons}>
          <TouchableOpacity
            activeOpacity={0.7}
            style={[styles.button, { backgroundColor: theme.raised }]}
            onPress={onOpenSettings}
            accessibilityRole="button"
          >
            <Text style={[styles.buttonText, { color: theme.text }]}>{t("whatsNew.openSettings")}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.8}
            style={[styles.button, { backgroundColor: theme.text }]}
            onPress={onClose}
            accessibilityRole="button"
          >
            <Text style={[styles.buttonText, { color: theme.onPrimary }]}>{t("whatsNew.gotIt")}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Same structure as the sound picker sheet, which sizes itself correctly with "fitToContents".
  container: {
    paddingTop: 8,
  },
  header: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  title: {
    fontFamily: FONTS.medium,
    fontSize: 20,
    lineHeight: 28,
    textAlign: "center",
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 32,
    gap: 16,
    // Keep it readable on iPad.
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
  },
  buttons: {
    flexDirection: "row",
    gap: 12,
  },
  button: {
    flex: 1,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    borderCurve: "continuous",
  },
  buttonText: {
    fontFamily: FONTS.medium,
    fontSize: 16,
  },
});
