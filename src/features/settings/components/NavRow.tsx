import { Text, TouchableOpacity, View } from "react-native";
import { ChevronRight, type LucideIcon } from "lucide-react-native";
import type { ThemeColors } from "../types";
import { RowIcon } from "./RowIcon";
import { ICON_STROKE, listStyles } from "./styles";

interface Props {
  label: string;
  value: string;
  icon?: LucideIcon;
  theme: ThemeColors;
  onPress: () => void;
}

/** A tappable row showing the current value: "Label    Value ›". */
export function NavRow({ label, value, icon, theme, onPress }: Props) {
  return (
    <TouchableOpacity activeOpacity={0.6} onPress={onPress} style={listStyles.row} accessibilityRole="button">
      <View style={listStyles.rowLeading}>
        {icon && <RowIcon icon={icon} color={theme.textTertiary} />}
        <Text style={[listStyles.rowLabel, { color: theme.text }]} numberOfLines={1}>
          {label}
        </Text>
      </View>
      <View style={[listStyles.rowTrailing, listStyles.navTrailing]}>
        <Text style={[listStyles.navValue, { color: theme.textSecondary }]} numberOfLines={1}>
          {value}
        </Text>
        <ChevronRight size={16} color={theme.textTertiary} strokeWidth={ICON_STROKE} />
      </View>
    </TouchableOpacity>
  );
}
