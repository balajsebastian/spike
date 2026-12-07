import type { GridLayout } from "@/features/monitor/helpers/grid";

export type AlarmSound = "beep" | "double-beep" | "arcade" | "siren" | "chime" | "signal";

export const ALARM_SOUNDS: { label: string; value: AlarmSound }[] = [
  { label: "Beep", value: "beep" },
  { label: "Double Beep", value: "double-beep" },
  { label: "Arcade", value: "arcade" },
  { label: "Siren", value: "siren" },
  { label: "Chime", value: "chime" },
  { label: "Signal", value: "signal" },
];

/** Each alarm kind has its own sound, so you can tell what is happening without looking. */
export type AlarmSoundKind = "urgentLow" | "low" | "high" | "urgentHigh" | "predicted" | "trend" | "noData";

export const ALARM_SOUND_KINDS: AlarmSoundKind[] = ["urgentLow", "low", "high", "urgentHigh", "predicted", "trend", "noData"];

export function isAlarmSoundKind(value: unknown): value is AlarmSoundKind {
  return ALARM_SOUND_KINDS.includes(value as AlarmSoundKind);
}

/** How far back the trend line goes. LibreLinkUp keeps about 12 hours, so that's the longest. */
export const TREND_WINDOW_HOURS = [2, 6, 12] as const;
export type TrendWindowHours = (typeof TREND_WINDOW_HOURS)[number];

export interface Settings {
  theme: "dark" | "light";
  unit: "mgdl" | "mmol";
  showTrendLine: boolean;
  trendWindowHours: TrendWindowHours;
  /** Shows the change over the last 5 minutes next to "x min ago". */
  showDelta: boolean;
  /** Green while in range, instead of the plain text color. */
  coloredValues: boolean;
  /** Time of day at the top of the monitor (the status bar is hidden there). */
  showClock: boolean;
  urgentLowThreshold: number;
  lowThreshold: number;
  highThreshold: number;
  urgentHighThreshold: number;
  urgentLowEnabled: boolean;
  lowEnabled: boolean;
  highEnabled: boolean;
  urgentHighEnabled: boolean;
  /** In range now, but on track to cross low / high within a few minutes. */
  predictedLowEnabled: boolean;
  predictedHighEnabled: boolean;
  fallingEnabled: boolean;
  risingEnabled: boolean;
  nonUrgentRepeatMinutes: number;
  /** Alarms when no new reading has arrived for `noDataMinutes` (sensor, app or internet down). */
  noDataEnabled: boolean;
  noDataMinutes: number;
  snoozeEnabled: boolean;
  snoozeMinutes: number;
  alarmSounds: Record<AlarmSoundKind, AlarmSound>;
  /** Keeps the monitor at `dayBrightness` percent outside the night hours, so the phone itself can stay bright. */
  dayBrightnessEnabled: boolean;
  dayBrightness: number;
  /** Dims the monitor between `nightStartMinutes` and `nightEndMinutes` (minutes after midnight). */
  nightModeEnabled: boolean;
  nightStartMinutes: number;
  nightEndMinutes: number;
  /** How bright the monitor stays at night, in percent (100 keeps the phone's own brightness). */
  nightBrightness: number;
  /**
   * Separate Low / High / Urgent High during the night hours, e.g. a higher High so a mild high doesn't wake you.
   * Urgent Low is never relaxed at night: it always uses `urgentLowThreshold`.
   */
  nightThresholdsEnabled: boolean;
  nightLowThreshold: number;
  nightHighThreshold: number;
  nightUrgentHighThreshold: number;
  /** A layout the user arranged per orientation; null keeps the automatic layout. */
  monitorLayout: MonitorLayoutSetting;
}

export interface MonitorLayoutSetting {
  portrait: GridLayout | null;
  landscape: GridLayout | null;
}

export const DEFAULT_SETTINGS: Settings = {
  theme: "dark",
  unit: "mgdl",
  showTrendLine: false,
  trendWindowHours: 2,
  showDelta: false,
  coloredValues: false,
  showClock: false,
  urgentLowThreshold: 55,
  lowThreshold: 70,
  highThreshold: 140,
  urgentHighThreshold: 250,
  urgentLowEnabled: true,
  lowEnabled: true,
  highEnabled: true,
  urgentHighEnabled: true,
  // Off until they've proven themselves on real nights: a false alarm wakes people up.
  predictedLowEnabled: false,
  predictedHighEnabled: false,
  fallingEnabled: true,
  risingEnabled: true,
  nonUrgentRepeatMinutes: 20,
  noDataEnabled: true,
  noDataMinutes: 20,
  snoozeEnabled: true,
  snoozeMinutes: 5,
  // Most urgent gets the most alarming sound.
  alarmSounds: {
    urgentLow: "siren",
    low: "double-beep",
    high: "chime",
    urgentHigh: "signal",
    predicted: "beep",
    trend: "beep",
    noData: "arcade",
  },
  dayBrightnessEnabled: false,
  dayBrightness: 50,
  nightModeEnabled: false,
  nightStartMinutes: 23 * 60,
  nightEndMinutes: 7 * 60,
  nightBrightness: 30,
  nightThresholdsEnabled: false,
  nightLowThreshold: 70,
  nightHighThreshold: 180,
  nightUrgentHighThreshold: 250,
  monitorLayout: { portrait: null, landscape: null },
};

/**
 * Ink neutrals: a near-black blue for night use, and its light counterpart. The chrome stays neutral;
 * color only comes from the glucose state (`ok`, `high`, `low`), toned for each background.
 */
export interface ThemeColors {
  /** The monitor, darkest so it glows least at night. */
  background: string;
  /** Behind the settings list and the other screens. */
  page: string;
  /** Cards. */
  surface: string;
  /** Controls inside cards: segmented, stepper, switch track. */
  raised: string;
  text: string;
  textSecondary: string;
  textTertiary: string;
  /** Hairlines: the text color at 8%. */
  border: string;
  /** The target range band in the trend chart. */
  band: string;
  /** Text on a `text`-colored (off-white / ink) button. */
  onPrimary: string;
  ok: string;
  high: string;
  low: string;
}

export const THEMES: Record<"dark" | "light", ThemeColors> = {
  dark: {
    background: "#07080d",
    page: "#0b0d14",
    surface: "#11141c",
    raised: "#1a1e28",
    text: "#eef0f5",
    textSecondary: "#a3a9b8",
    textTertiary: "#7a8296",
    border: "rgba(238, 240, 245, 0.08)",
    band: "rgba(238, 240, 245, 0.05)",
    onPrimary: "#0b0d14",
    ok: "#4cc38a",
    high: "#f5a524",
    low: "#e5484d",
  },
  light: {
    background: "#f5f7fa",
    page: "#f5f7fa",
    surface: "#ffffff",
    raised: "#eceff4",
    text: "#111827",
    textSecondary: "#4b5565",
    textTertiary: "#6b7487",
    border: "rgba(17, 24, 39, 0.08)",
    band: "rgba(17, 24, 39, 0.05)",
    onPrimary: "#ffffff",
    ok: "#16a34a",
    high: "#b45309",
    low: "#dc2626",
  },
};

export function mgdlToMmol(mgdl: number): number {
  return Math.round((mgdl / 18.0182) * 10) / 10;
}

export function formatGlucose(mgdl: number, unit: "mgdl" | "mmol"): string {
  if (unit === "mmol") return mgdlToMmol(mgdl).toFixed(1);
  return String(Math.round(mgdl));
}
