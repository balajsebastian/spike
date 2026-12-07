import type { GlucoseReading } from "@/shared/types";

const FIVE_MINUTES = 5 * 60_000;
const SAMPLE_MGDL = 112;
/** Minutes since the sample reading, shown as "2 min ago". */
export const SAMPLE_MINUTES_AGO = 2;
/** Change over the last 5 minutes, in mg/dL. */
export const SAMPLE_DELTA_MGDL = 2;

/**
 * An in-range reading for the editor preview. The editor never polls the CGM (the monitor already does),
 * so it shows a steady sample: latest 112 mg/dL, flat, two minutes old.
 */
export function sampleReading(now: number): GlucoseReading {
  return { valueMgdl: SAMPLE_MGDL, trend: "Flat", trendArrow: "→", timestampMs: now - SAMPLE_MINUTES_AGO * 60_000 };
}

/** Two hours of gentle movement ending at the sample reading, so the chart preview looks like a real night. */
export function sampleHistory(now: number): GlucoseReading[] {
  const latest = sampleReading(now);
  return Array.from({ length: 24 }, (_, i) => {
    const stepsBack = 23 - i;
    const valueMgdl = Math.round(SAMPLE_MGDL - SAMPLE_DELTA_MGDL + 14 * Math.sin(stepsBack / 4) + (stepsBack === 0 ? SAMPLE_DELTA_MGDL : 0));
    return { ...latest, valueMgdl, timestampMs: latest.timestampMs - stepsBack * FIVE_MINUTES };
  });
}
