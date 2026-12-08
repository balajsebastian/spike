import { useWindowDimensions } from "react-native";
import { useTranslation } from "react-i18next";
import { ChartSpline, Clock, Diff, History, LayoutDashboard, Moon, Palette, Ruler } from "lucide-react-native";
import { TREND_WINDOW_HOURS, type Settings, type ThemeColors } from "../types";
import { Section } from "./Section";
import { Toggle } from "./Toggle";
import { Row } from "./Row";
import { Segmented } from "./Segmented";
import { hiddenElements, layoutForMonitor } from "@/features/monitor/helpers/grid";
import { NavRow } from "./NavRow";

interface Props {
  settings: Settings;
  theme: ThemeColors;
  onChange: (partial: Partial<Settings>) => void;
  onOpenLayoutEditor: () => void;
}

export function DisplaySection({ settings, theme, onChange, onOpenLayoutEditor }: Props) {
  const { t } = useTranslation();
  const { width, height } = useWindowDimensions();
  // The editor edits the orientation the phone is in, so the row shows that one.
  const orientation = width > height ? "landscape" : "portrait";
  const layout = layoutForMonitor(settings.monitorLayout[orientation], orientation, hiddenElements(settings));

  return (
    <Section title={t("settings.sections.display")} theme={theme}>
      <Row label={t("settings.theme")} icon={Moon} theme={theme}>
        <Segmented
          options={[
            { label: t("settings.themeDark"), value: "dark" as const },
            { label: t("settings.themeLight"), value: "light" as const },
          ]}
          value={settings.theme}
          onChange={(mode) => onChange({ theme: mode })}
          theme={theme}
        />
      </Row>
      <Row label={t("settings.unit")} icon={Ruler} theme={theme}>
        <Segmented
          options={[
            { label: "mg/dL", value: "mgdl" as const },
            { label: "mmol/L", value: "mmol" as const },
          ]}
          value={settings.unit}
          onChange={(unit) => onChange({ unit })}
          theme={theme}
        />
      </Row>
      <Row label={t("settings.coloredValues")} icon={Palette} info={t("settings.info.coloredValues")} theme={theme}>
        <Toggle theme={theme} value={settings.coloredValues} onValueChange={(coloredValues) => onChange({ coloredValues })} />
      </Row>
      <Row label={t("settings.clock")} icon={Clock} info={t("settings.info.clock")} theme={theme}>
        <Toggle theme={theme} value={settings.showClock} onValueChange={(showClock) => onChange({ showClock })} />
      </Row>
      <Row label={t("settings.delta")} icon={Diff} info={t("settings.info.delta")} theme={theme}>
        <Toggle theme={theme} value={settings.showDelta} onValueChange={(showDelta) => onChange({ showDelta })} />
      </Row>
      <Row label={t("settings.trendLine")} icon={ChartSpline} info={t("settings.info.trendLine")} theme={theme}>
        <Toggle theme={theme} value={settings.showTrendLine} onValueChange={(showTrendLine) => onChange({ showTrendLine })} />
      </Row>
      {settings.showTrendLine && (
        <Row label={t("settings.trendWindow")} icon={History} info={t("settings.info.trendWindow")} theme={theme}>
          <Segmented
            options={TREND_WINDOW_HOURS.map((hours) => ({ label: `${hours}h`, value: String(hours) }))}
            value={String(settings.trendWindowHours)}
            onChange={(value) => onChange({ trendWindowHours: Number(value) as Settings["trendWindowHours"] })}
            theme={theme}
          />
        </Row>
      )}
      <NavRow
        label={t("settings.monitorLayout")}
        value={layout ? t("settings.layoutCustom") : t("settings.layoutAutomatic")}
        icon={LayoutDashboard}
        theme={theme}
        onPress={onOpenLayoutEditor}
      />
    </Section>
  );
}
