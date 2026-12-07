import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useTranslation } from "react-i18next";
import { FONTS } from "@/shared/fonts";
import type { ThemeColors } from "@/features/settings/types";
import type { LibrePerson } from "@/providers/libre/types";

interface Props {
  people: LibrePerson[];
  theme: ThemeColors;
  onPick: (person: LibrePerson) => void;
  onBack: () => void;
}

/** After a LibreLinkUp login that follows more than one person: who should Spike show? */
export function PersonPicker({ people, theme, onPick, onBack }: Props) {
  const { t } = useTranslation();

  return (
    <View style={[styles.container, { backgroundColor: theme.page }]}>
      <Text style={[styles.title, { color: theme.text }]} accessibilityRole="header">
        {t("login.pickPerson.title")}
      </Text>
      <Text style={[styles.subtitle, { color: theme.textSecondary }]}>{t("login.pickPerson.subtitle")}</Text>

      {people.map((person) => (
        <TouchableOpacity
          key={person.patientId}
          activeOpacity={0.6}
          style={[styles.person, { backgroundColor: theme.surface, borderColor: theme.border }]}
          onPress={() => onPick(person)}
          accessibilityRole="button"
        >
          <Text style={[styles.personName, { color: theme.text }]}>{person.name}</Text>
        </TouchableOpacity>
      ))}

      <TouchableOpacity style={styles.back} onPress={onBack} accessibilityRole="button">
        <Text style={[styles.backText, { color: theme.textSecondary }]}>{t("login.pickPerson.back")}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  title: {
    fontFamily: FONTS.medium,
    fontSize: 28,
    lineHeight: 36,
    letterSpacing: -0.56,
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: FONTS.regular,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 32,
  },
  person: {
    minHeight: 52,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 12,
    borderCurve: "continuous",
    paddingHorizontal: 16,
    justifyContent: "center",
    marginBottom: 8,
  },
  personName: {
    fontFamily: FONTS.medium,
    fontSize: 15,
  },
  back: {
    alignItems: "center",
    paddingVertical: 16,
    marginTop: 16,
  },
  backText: {
    fontFamily: FONTS.regular,
    fontSize: 15,
  },
});
