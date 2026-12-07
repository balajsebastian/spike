import { ActivityIndicator, Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useTranslation } from "react-i18next";
import iconImage from "@assets/icon.png";
import { OptionGroup } from "@/shared/OptionGroup";
import { FONTS } from "@/shared/fonts";
import type { ThemeColors } from "@/features/settings/types";
import type { DexcomRegion } from "@/providers/dexcom/types";
import { DEXCOM_REGIONS, LOGIN_SOURCES, type LoginSource } from "../helpers/connection";

interface Props {
  source: LoginSource;
  field1: string;
  field2: string;
  region: DexcomRegion;
  error: string | null;
  testing: boolean;
  theme: ThemeColors;
  onChangeSource: (source: LoginSource) => void;
  onChangeField1: (value: string) => void;
  onChangeField2: (value: string) => void;
  onChangeRegion: (region: DexcomRegion) => void;
  onSubmit: () => void;
}

/** Source picker, two fields (labels depend on the source), Dexcom region, connect button. */
export function LoginForm({
  source,
  field1,
  field2,
  region,
  error,
  testing,
  theme,
  onChangeSource,
  onChangeField1,
  onChangeField2,
  onChangeRegion,
  onSubmit,
}: Props) {
  const { t } = useTranslation();
  const inputStyle = [styles.input, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text }];

  return (
    <View style={[styles.container, { backgroundColor: theme.page }]}>
      <View style={styles.content}>
        <Image source={iconImage} style={styles.logo} accessibilityLabel="Spike" />
        <Text style={[styles.title, { color: theme.text }]} accessibilityRole="header">
          {t("login.subtitle")}
        </Text>

        <OptionGroup
          options={LOGIN_SOURCES}
          value={source}
          onChange={onChangeSource}
          theme={theme}
          disabled={testing}
          containerStyle={styles.sourceRow}
        />

        <TextInput
          style={inputStyle}
          placeholder={t(`login.${source}.field1`)}
          placeholderTextColor={theme.textTertiary}
          value={field1}
          onChangeText={onChangeField1}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType={source === "nightscout" ? "url" : "default"}
          editable={!testing}
          accessibilityLabel={t(`login.${source}.field1`)}
        />

        <TextInput
          style={inputStyle}
          placeholder={t(`login.${source}.field2`)}
          placeholderTextColor={theme.textTertiary}
          value={field2}
          onChangeText={onChangeField2}
          secureTextEntry={source !== "nightscout"}
          editable={!testing}
          accessibilityLabel={t(`login.${source}.field2`)}
        />

        {source === "dexcom" && (
          <View style={styles.regionRow}>
            <Text style={[styles.regionLabel, { color: theme.textSecondary }]}>{t("login.region")}</Text>
            <OptionGroup
              options={DEXCOM_REGIONS}
              value={region}
              onChange={onChangeRegion}
              theme={theme}
              disabled={testing}
              containerStyle={styles.regionOptions}
            />
          </View>
        )}

        <TouchableOpacity
          activeOpacity={0.8}
          style={[styles.loginBtn, { backgroundColor: theme.text }, testing && styles.loginBtnDisabled]}
          onPress={onSubmit}
          disabled={testing}
          accessibilityRole="button"
        >
          {testing ? (
            <ActivityIndicator color={theme.onPrimary} />
          ) : (
            <Text style={[styles.loginText, { color: theme.onPrimary }]}>{t("login.connect")}</Text>
          )}
        </TouchableOpacity>

        {error && <Text style={[styles.error, { color: theme.low }]}>{error}</Text>}

        <Text style={[styles.hint, { color: theme.textTertiary }]}>{t(`login.${source}.hint`)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  // Keep the form at phone width on tablets.
  content: {
    width: "100%",
    maxWidth: 440,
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
    marginBottom: 32,
  },
  sourceRow: {
    marginBottom: 24,
  },
  input: {
    height: 48,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 10,
    borderCurve: "continuous",
    fontFamily: FONTS.regular,
    fontSize: 15,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  regionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    marginTop: 8,
    marginBottom: 24,
  },
  regionLabel: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 20,
  },
  regionOptions: {
    width: 168,
  },
  loginBtn: {
    height: 48,
    borderRadius: 12,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
  },
  loginBtnDisabled: {
    opacity: 0.5,
  },
  loginText: {
    fontFamily: FONTS.medium,
    fontSize: 16,
  },
  error: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 16,
  },
  hint: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 24,
  },
});
