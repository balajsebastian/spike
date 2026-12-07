import type { Settings, ThemeColors } from "@/features/settings/types";
import { HIGH_BUFFER } from "../constants";

/** Red below low, normal (or green with Colored Values) in range, orange just above high, red well above it. */
export function getRangeColor(mgdl: number, settings: Settings, theme: ThemeColors, normalColor: string): string {
  if (mgdl < settings.lowThreshold) return theme.low;
  if (mgdl <= settings.highThreshold) return settings.coloredValues ? theme.ok : normalColor;
  if (mgdl <= settings.highThreshold + HIGH_BUFFER) return theme.high;
  return theme.low;
}
