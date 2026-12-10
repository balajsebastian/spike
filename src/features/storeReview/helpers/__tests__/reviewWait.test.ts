import { describe, expect, it } from "@jest/globals";

import { reviewWaitMs } from "../reviewWait";

const NOW = 1_000_000_000;

describe("reviewWaitMs", () => {
  it("waits 30 seconds right after the app is opened or the monitor is back from Settings", () => {
    expect(reviewWaitMs(NOW, NOW)).toBe(30_000);
    expect(reviewWaitMs(NOW, NOW - 60_000)).toBe(30_000);
  });

  it("waits the full 2 calm minutes when nobody has touched the phone in a while", () => {
    expect(reviewWaitMs(NOW, NOW - 2 * 60_000)).toBe(2 * 60_000);
    expect(reviewWaitMs(NOW, NOW - 60 * 60_000)).toBe(2 * 60_000);
  });
});
