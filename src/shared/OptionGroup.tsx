import { StyleSheet, Text, TouchableOpacity, View, type StyleProp, type ViewStyle } from "react-native";
import { FONTS } from "./fonts";

interface OptionGroupProps<T extends string> {
  options: { label: string; value: T }[];
  value: T;
  onChange: (value: T) => void;
  theme: { raised: string; text: string; textSecondary: string; onPrimary: string };
  disabled?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

/** A segmented control: the chosen option is the one filled block. */
export function OptionGroup<T extends string>({ options, value, onChange, theme, disabled, containerStyle }: OptionGroupProps<T>) {
  return (
    <View style={[styles.container, { backgroundColor: theme.raised }, containerStyle]}>
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <TouchableOpacity
            key={opt.value}
            style={[styles.button, selected && { backgroundColor: theme.text }]}
            onPress={() => onChange(opt.value)}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityState={{ selected, disabled }}
          >
            <Text style={[styles.label, { color: selected ? theme.onPrimary : theme.textSecondary }]}>{opt.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: 2,
    padding: 2,
    borderRadius: 10,
    borderCurve: "continuous",
  },
  button: {
    flex: 1,
    height: 36,
    borderRadius: 8,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontFamily: FONTS.medium,
    fontSize: 14,
  },
});
