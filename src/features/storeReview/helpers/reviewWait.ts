import { CALM_FOR_MS, ENGAGED_CALM_MS } from "../constants";

/** How long things must stay calm before asking: short if the user just opened Spike or came back to the monitor. */
export function reviewWaitMs(now: number, engagedAt: number): number {
  return now - engagedAt < CALM_FOR_MS ? ENGAGED_CALM_MS : CALM_FOR_MS;
}
