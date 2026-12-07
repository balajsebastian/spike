import { describe, expect, it } from "@jest/globals";
import { defaultGridLayout } from "@/features/monitor/helpers/grid";
import { migrateSettings } from "../migrateSettings";

describe("migrateSettings monitorLayout", () => {
  it("defaults to the automatic layout in both orientations", () => {
    expect(migrateSettings({}).monitorLayout).toEqual({ portrait: null, landscape: null });
  });

  it("keeps a valid portrait layout", () => {
    const portrait = defaultGridLayout("portrait");
    expect(migrateSettings({ monitorLayout: { portrait, landscape: null } }).monitorLayout).toEqual({
      portrait,
      landscape: null,
    });
  });

  it("drops a broken landscape layout and keeps a valid portrait one", () => {
    const portrait = defaultGridLayout("portrait");
    const landscape = defaultGridLayout("landscape");
    landscape.elements.status = { ...landscape.elements.reading };
    expect(migrateSettings({ monitorLayout: { portrait, landscape } }).monitorLayout).toEqual({
      portrait,
      landscape: null,
    });
  });

  it("drops a value that is not a layout at all", () => {
    const stored = { monitorLayout: "junk" } as unknown as Parameters<typeof migrateSettings>[0];
    expect(migrateSettings(stored).monitorLayout).toEqual({ portrait: null, landscape: null });
  });
});
