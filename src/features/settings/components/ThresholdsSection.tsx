import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import { ArrowDown, ArrowUp, ChevronsDown, ChevronsUp, type LucideIcon } from "lucide-react-native";
import type { Settings, ThemeColors } from "../types";
import type { StepDirection, ThresholdKey } from "../helpers/steppers";
import { formatThreshold } from "../helpers/format";
import { Section } from "./Section";
import { Row } from "./Row";
import { Stepper } from "./Stepper";
import { ThresholdRuler } from "./ThresholdRuler";

type ThresholdRow = { key: ThresholdKey; labelKey: string; icon: LucideIcon };

const THRESHOLD_ROWS: ThresholdRow[] = [
  { key: "urgentLowThreshold", labelKey: "settings.urgentLow", icon: ChevronsDown },
  { key: "lowThreshold", labelKey: "settings.low", icon: ArrowDown },
  { key: "highThreshold", labelKey: "settings.high", icon: ArrowUp },
  { key: "urgentHighThreshold", labelKey: "settings.urgentHigh", icon: ChevronsUp },
];

/** Urgent Low isn't here: it's the same day and night. */
export const NIGHT_THRESHOLD_ROWS: ThresholdRow[] = [
  { key: "nightLowThreshold", labelKey: "settings.low", icon: ArrowDown },
  { key: "nightHighThreshold", labelKey: "settings.high", icon: ArrowUp },
  { key: "nightUrgentHighThreshold", labelKey: "settings.urgentHigh", icon: ChevronsUp },
];

interface Props {
  settings: Settings;
  theme: ThemeColors;
  onStep: (key: ThresholdKey, direction: StepDirection) => void;
}

export function ThresholdsSection({ settings, theme, onStep }: Props) {
  const { t } = useTranslation();

  return (
    <Section title={t("settings.sections.thresholds")} theme={theme}>
      <ThresholdRuler
        thresholds={{
          urgentLow: settings.urgentLowThreshold,
          low: settings.lowThreshold,
          high: settings.highThreshold,
          urgentHigh: settings.urgentHighThreshold,
        }}
        unit={settings.unit}
        theme={theme}
      />
      {thresholdRows(THRESHOLD_ROWS, { settings, theme, onStep }, t)}
    </Section>
  );
}

/** One row per threshold, as an array (not a component), so Section puts a separator between each. */
export function thresholdRows(rows: ThresholdRow[], { settings, theme, onStep }: Props, t: TFunction) {
  return rows.map(({ key, labelKey, icon }) => (
    <Row key={key} label={t(labelKey)} icon={icon} theme={theme}>
      <Stepper
        displayValue={formatThreshold(settings[key], settings.unit)}
        onStep={(direction) => onStep(key, direction)}
        theme={theme}
      />
    </Row>
  ));
}
