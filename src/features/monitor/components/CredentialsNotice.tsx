import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useTranslation } from "react-i18next";
import { FONTS } from "@/shared/fonts";
import type { ThemeColors } from "@/features/settings/types";

interface Props {
  reason: "invalid" | "locked";
  theme: ThemeColors;
  onLoginAgain: () => void;
}

/** Shown when the CGM account rejected the saved login and polling stopped. */
export function CredentialsNotice({ reason, theme, onLoginAgain }: Props) {
  const { t } = useTranslation();

  return (
    <View style={styles.box}>
      <Text style={[styles.text, { color: theme.low }]}>
        {t(reason === "locked" ? "monitor.accountLocked" : "monitor.credentialsRejected")}
      </Text>
      <TouchableOpacity activeOpacity={0.8} style={[styles.button, { backgroundColor: theme.text }]} onPress={onLoginAgain}>
        <Text style={[styles.buttonText, { color: theme.onPrimary }]}>{t("monitor.loginAgain")}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    marginTop: 24,
    paddingHorizontal: 32,
    alignItems: "center",
    gap: 16,
  },
  text: {
    fontFamily: FONTS.medium,
    fontSize: 16,
    lineHeight: 24,
    textAlign: "center",
  },
  button: {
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
});
