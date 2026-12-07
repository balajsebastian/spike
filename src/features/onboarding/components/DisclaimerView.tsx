import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { EdgeInsets } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { BellRing, Lock, Smartphone, Stethoscope, type LucideIcon } from "lucide-react-native";
import iconImage from "@assets/icon.png";
import type { ThemeColors } from "@/features/settings/types";
import { FONTS } from "@/shared/fonts";
import { DisclaimerPoint, POINT_GAP, POINT_ICON_SIZE, POINT_PADDING } from "./DisclaimerPoint";

const POINTS: { icon: LucideIcon; titleKey: string; bodyKey: string; important?: boolean }[] = [
  { icon: Smartphone, titleKey: "disclaimer.keepOpenTitle", bodyKey: "disclaimer.keepOpenBody", important: true },
  { icon: Stethoscope, titleKey: "disclaimer.notMedicalTitle", bodyKey: "disclaimer.notMedicalBody" },
  { icon: BellRing, titleKey: "disclaimer.supplementaryTitle", bodyKey: "disclaimer.supplementaryBody" },
  { icon: Lock, titleKey: "disclaimer.noDataTitle", bodyKey: "disclaimer.noDataBody" },
];

interface Props {
  theme: ThemeColors;
  insets: EdgeInsets;
  onAccept: () => void;
}

export function DisclaimerView({ theme, insets, onAccept }: Props) {
  const { t } = useTranslation();

  return (
    <View style={[styles.container, { backgroundColor: theme.page }]}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 32 }]} showsVerticalScrollIndicator={false}>
        <Image source={iconImage} style={styles.logo} accessibilityLabel="Spike" />
        <Text style={[styles.title, { color: theme.text }]} accessibilityRole="header">
          {t("disclaimer.title")}
        </Text>
        <Text style={[styles.intro, { color: theme.textSecondary }]}>{t("disclaimer.intro")}</Text>

        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          {POINTS.map((point, index) => (
            <View key={point.titleKey}>
              {index > 0 && <View style={[styles.separator, { backgroundColor: theme.border }]} />}
              <DisclaimerPoint
                icon={point.icon}
                title={t(point.titleKey)}
                body={t(point.bodyKey)}
                important={point.important}
                theme={theme}
              />
            </View>
          ))}
        </View>
      </ScrollView>
      <View
        style={[
          styles.footer,
          { backgroundColor: theme.page, borderTopColor: theme.border, paddingBottom: insets.bottom + 16 },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.8}
          style={[styles.acceptBtn, { backgroundColor: theme.text }]}
          onPress={onAccept}
          accessibilityRole="button"
        >
          <Text style={[styles.acceptText, { color: theme.onPrimary }]}>{t("disclaimer.accept")}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 24,
    paddingBottom: 24,
    // Keep the text readable on iPad instead of stretching it across the screen.
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
  },
  logo: {
    width: 48,
    height: 48,
    borderRadius: 12,
    borderCurve: "continuous",
  },
  title: {
    fontFamily: FONTS.medium,
    fontSize: 28,
    lineHeight: 36,
    letterSpacing: -0.56,
    marginTop: 24,
    marginBottom: 8,
  },
  intro: {
    fontFamily: FONTS.regular,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 24,
  },
  card: {
    borderRadius: 16,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
  },
  // Starts under the titles, so the icons read as one column.
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: POINT_PADDING + POINT_ICON_SIZE + POINT_GAP,
  },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  acceptBtn: {
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
    height: 48,
    borderRadius: 12,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
  },
  acceptText: {
    fontFamily: FONTS.medium,
    fontSize: 16,
  },
});
