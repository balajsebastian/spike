import { Platform, Switch } from "react-native";
import type { ThemeColors } from "../types";

interface Props {
  value: boolean;
  onValueChange: (value: boolean) => void;
  theme: ThemeColors;
  accessibilityLabel?: string;
}

/**
 * The system switch with a green track when on, so on and off read apart at a glance
 * (a neutral track made them look the same). The off track is the raised neutral.
 */
export function Toggle({ value, onValueChange, theme, accessibilityLabel }: Props) {
  return (
    <Switch
      value={value}
      onValueChange={onValueChange}
      trackColor={{ false: theme.raised, true: theme.ok }}
      // iOS draws its own white thumb; Android's follows the state.
      thumbColor={Platform.OS === "android" ? (value ? "#ffffff" : theme.textTertiary) : undefined}
      ios_backgroundColor={theme.raised}
      accessibilityLabel={accessibilityLabel}
    />
  );
}
