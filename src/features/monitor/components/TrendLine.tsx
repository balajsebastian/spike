import Svg, { Circle, Line, Rect, Text as SvgText } from "react-native-svg";
import { useTranslation } from "react-i18next";
import type { GlucoseReading } from "@/shared/types";
import { formatGlucose, type Settings, type ThemeColors } from "@/features/settings/types";
import { FONTS } from "@/shared/fonts";
import { getRangeColor } from "../helpers/range";
import { bucketMinutes, plotValue, trendDots } from "../helpers/trendChart";

const MAX_DOT_RADIUS = 4;
const MIN_DOT_RADIUS = 2;
// Dots take at most this share of the space between them, so long windows don't merge into a line.
const DOT_SPACING_RATIO = 0.35;
const LAST_DOT_RADIUS = 5;
// A thin ring around the latest dot, instead of a glow.
const HALO_RADIUS = 9;
const OLDEST_OPACITY = 0.35;
const LABEL_WIDTH = 40;
const BAND_RADIUS = 4;
const LABEL_SIZE = 12;
// Room under the dots for "12h ago … now", and the gap between them and the chart.
const TIME_AXIS_HEIGHT = 18;
const TIME_AXIS_GAP = 6;

interface Props {
  readings: GlucoseReading[];
  windowMinutes: number;
  now: number;
  width: number;
  height: number;
  settings: Settings;
  theme: ThemeColors;
}

/**
 * Dexcom-style dots for the last few hours, so a glance tells a sudden drop from a gradual one.
 * The target range is a quiet band; only its edges are labelled, so the big number stays the main thing.
 */
export function TrendLine({ readings, windowMinutes, now, width, height, settings, theme }: Props) {
  const { t } = useTranslation();
  if (readings.length < 2 || width <= 0) return null;

  const dots = trendDots(readings, windowMinutes);
  const last = dots[dots.length - 1];
  const startX = now - windowMinutes * 60_000;

  const plotLeft = LABEL_WIDTH;
  // Leave room for the halo around the latest dot.
  const plotRight = width - HALO_RADIUS - 1;
  const plotTop = HALO_RADIUS + 1;
  const plotBottom = height - TIME_AXIS_HEIGHT - HALO_RADIUS - 1;
  const x = (ms: number) => plotLeft + ((ms - startX) / (now - startX)) * (plotRight - plotLeft);
  const dotSpacing = (plotRight - plotLeft) / (windowMinutes / bucketMinutes(windowMinutes));
  const dotRadius = Math.max(MIN_DOT_RADIUS, Math.min(MAX_DOT_RADIUS, dotSpacing * DOT_SPACING_RATIO));
  // Fixed low-to-high range, so a spike or a drop never stretches the chart or pushes what's around it.
  const { lowThreshold: low, highThreshold: high } = settings;
  const y = (mgdl: number) => plotTop + (1 - (plotValue(mgdl, settings) - low) / (high - low)) * (plotBottom - plotTop);

  const thresholds = [settings.highThreshold, settings.lowThreshold];
  // Right under the low line, or under a dot sitting on it.
  const chartBottom = Math.max(
    y(settings.lowThreshold),
    ...dots.map((r) => y(r.valueMgdl) + dotRadius),
    y(last.valueMgdl) + HALO_RADIUS,
  );
  const timeAxisY = Math.min(height - 2, chartBottom + TIME_AXIS_GAP + LABEL_SIZE);
  const lastColor = getRangeColor(last.valueMgdl, settings, theme, theme.text);
  const bandTop = y(settings.highThreshold);
  const bandBottom = y(settings.lowThreshold);

  return (
    <Svg width={width} height={height}>
      <Rect
        x={plotLeft}
        y={bandTop}
        width={plotRight - plotLeft}
        height={bandBottom - bandTop}
        rx={BAND_RADIUS}
        fill={theme.band}
      />
      {thresholds.map((mgdl) => (
        <Line
          key={`line-${mgdl}`}
          x1={plotLeft}
          x2={plotRight}
          y1={y(mgdl)}
          y2={y(mgdl)}
          stroke={theme.border}
          strokeWidth={1}
        />
      ))}
      {thresholds.map((mgdl) => (
        <SvgText
          key={`label-${mgdl}`}
          x={0}
          y={y(mgdl) + LABEL_SIZE / 3}
          fontSize={LABEL_SIZE}
          fontFamily={FONTS.mono}
          fill={theme.textTertiary}
        >
          {formatGlucose(mgdl, settings.unit)}
        </SvgText>
      ))}

      {dots.slice(0, -1).map((r) => {
        // Older readings fade out so the eye lands on the recent end.
        const age = (r.timestampMs - startX) / (now - startX);
        return (
          <Circle
            key={r.timestampMs}
            cx={x(r.timestampMs)}
            cy={y(r.valueMgdl)}
            r={dotRadius}
            fill={getRangeColor(r.valueMgdl, settings, theme, theme.textSecondary)}
            opacity={OLDEST_OPACITY + (1 - OLDEST_OPACITY) * Math.max(0, Math.min(1, age))}
          />
        );
      })}

      <SvgText x={plotLeft} y={timeAxisY} fontSize={LABEL_SIZE} fontFamily={FONTS.mono} fill={theme.textTertiary} textAnchor="start">
        {t("monitor.trendStart", { count: windowMinutes / 60 })}
      </SvgText>
      <SvgText x={plotRight} y={timeAxisY} fontSize={LABEL_SIZE} fontFamily={FONTS.mono} fill={theme.textTertiary} textAnchor="end">
        {t("monitor.trendNow")}
      </SvgText>

      <Circle
        cx={x(last.timestampMs)}
        cy={y(last.valueMgdl)}
        r={HALO_RADIUS}
        fill="none"
        stroke={lastColor}
        strokeWidth={1.5}
        opacity={0.5}
      />
      <Circle cx={x(last.timestampMs)} cy={y(last.valueMgdl)} r={LAST_DOT_RADIUS} fill={lastColor} />
    </Svg>
  );
}
