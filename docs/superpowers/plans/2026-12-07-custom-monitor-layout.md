# Custom Monitor Layout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let users drag and resize the monitor's elements on a snapping grid, saved per orientation, with safety rules that keep the reading, status and Snooze readable.

**Architecture:** Pure grid math in `src/features/monitor/helpers/grid.ts` (rects in cells, validation, snapping, automatic layout as cells, pixel frames). `Settings.monitorLayout` stores a `GridLayout` per orientation, validated in `migrateSettings`. `MonitorView` renders absolutely positioned frames when a custom layout exists and the current flow layout otherwise. A full-screen editor route uses react-native-gesture-handler + react-native-reanimated to drag and resize.

**Tech Stack:** Expo SDK 58, expo-router, react-native-gesture-handler 3.3, react-native-reanimated 4.7.1 + react-native-worklets 0.13.0 (via `npx expo install`), expo-haptics, jest-expo ~58.0.15.

**Spec:** `docs/superpowers/specs/2026-12-07-custom-monitor-layout-design.md`

## Global Constraints

- Work on a new branch `feat/custom-monitor-layout` from `feat/unslop-redesign`. No push, no release.
- Grid: portrait 6 columns × 12 rows; landscape 12 columns × 6 rows.
- Elements on the grid: `reading`, `status`, `trend`, `clock`. Snooze and warnings are never on the grid.
- Minimum sizes (w × h cells): portrait reading 4×3, status 3×1, trend 4×2, clock 2×1; landscape reading 5×3, status 4×1, trend 4×2, clock 3×1.
- Status text never below 16pt.
- `monitorLayout` default `{ portrait: null, landscape: null }`; `null` = today's automatic layout, unchanged.
- An invalid stored layout becomes `null`, never a broken screen.
- Hidden elements (Clock / Trend line off) keep their cells; the editor shows them dimmed with "Off in Settings".
- Warnings take a band above the Snooze band while showing; the grid shrinks to the space left.
- Editor is entered only from Settings (no long press on the monitor).
- Styling follows the redesign: `ThemeColors`, `FONTS` from `@/shared/fonts`, 4pt grid, no new colors.
- Every new string in all six locales (`src/shared/i18n/{en,de,es,fr,it,ro}.json`).
- Before each commit: `npx tsc --noEmit`, `npx expo lint`, `npm test` pass.

## Review Focus

1. A layout saved on a small phone opened on an iPad or after rotation: it must still render inside the screen, since cells scale (Task 4 test `framesScaleWithArea`).
2. A stored layout from a future/older version, or hand-corrupted (missing element, negative col, overlap, below minimum): must fall back to automatic (Task 1 `sanitizeGridLayout` tests, Task 3 migrate test).
3. A warning appears while a custom layout is active: no element may be covered; the reading still fits (Task 4 `framesWithWarningBand`).
4. mmol/L with a custom reading rect: "10.5" plus arrow must fit the rect width (Task 4 `readingFontFitsMmol`).
5. Dragging an element onto a hidden element's cells: refused (Task 1 `moveRect` blocks hidden owners because they're part of the layout).

---

### Task 1: Test runner and grid core

**Files:**
- Modify: `package.json` (devDeps + `"test": "jest"` script, `"jest": { "preset": "jest-expo" }`)
- Create: `src/features/monitor/helpers/grid.ts`
- Test: `src/features/monitor/helpers/__tests__/grid.test.ts`

**Interfaces:**
- Produces:
  - `type Orientation = "portrait" | "landscape"`
  - `type ElementId = "reading" | "status" | "trend" | "clock"`; `const ELEMENT_IDS: ElementId[]`
  - `interface CellRect { col: number; row: number; w: number; h: number }`
  - `interface GridLayout { version: 1; elements: Record<ElementId, CellRect> }`
  - `const GRID: Record<Orientation, { cols: number; rows: number }>`
  - `const MIN_SIZE: Record<Orientation, Record<ElementId, { w: number; h: number }>>`
  - `rectsOverlap(a: CellRect, b: CellRect): boolean`
  - `isRectValid(rect: CellRect, id: ElementId, orientation: Orientation): boolean` (integers, inside grid, ≥ minimum)
  - `sanitizeGridLayout(value: unknown, orientation: Orientation): GridLayout | null`
  - `moveRect(layout: GridLayout, id: ElementId, col: number, row: number, orientation: Orientation): GridLayout | null` (null when out of bounds or overlapping any other element, hidden ones included)
  - `resizeRect(layout: GridLayout, id: ElementId, w: number, h: number, orientation: Orientation): GridLayout | null`

- [ ] **Step 1: Install the runner** — `npx expo install jest-expo jest @types/jest -- --save-dev`; add the script and preset above. Run `npm test -- --passWithNoTests`, expect exit 0.
- [ ] **Step 2: Write failing tests** in `grid.test.ts`:
  - `rectsOverlap`: `{0,0,2,2}` vs `{1,1,2,2}` → true; `{0,0,2,2}` vs `{2,0,2,2}` → false (touching edges don't overlap).
  - `isRectValid`: portrait reading `{0,0,4,3}` → true; `{0,0,3,3}` → false (below 4×3); `{3,0,4,3}` → false (col 3 + w 4 > 6); `{0,0,4.5,3}` → false.
  - `sanitizeGridLayout`: a valid portrait layout round-trips; `null`, `"x"`, missing `clock`, `version: 2`, overlapping reading/status, status `{0,0,2,1}` (below 3×1) each → `null`.
  - `moveRect`: moving `status` onto the `trend` rect → `null`; moving onto a free spot → new layout with only `status` changed; original object unchanged.
  - `resizeRect`: shrinking portrait `reading` to 3×3 → `null`; growing into `clock` → `null`.
- [ ] **Step 3: Run** `npm test -- grid` → FAIL (module not found).
- [ ] **Step 4: Implement** `grid.ts` with the values from Global Constraints.
- [ ] **Step 5: Run** `npm test -- grid` → PASS.
- [ ] **Step 6: Commit** `feat: add grid helpers for the custom monitor layout`.

### Task 2: Automatic layout expressed in cells

**Files:**
- Modify: `src/features/monitor/helpers/grid.ts`
- Test: `src/features/monitor/helpers/__tests__/grid.test.ts`

**Interfaces:**
- Consumes: Task 1 types.
- Produces: `defaultGridLayout(orientation: Orientation): GridLayout` — the starting point when the editor opens on the automatic layout.

Fixed cells (the automatic layout's shape, rounded to the grid; must satisfy `sanitizeGridLayout`):
- portrait: clock `{1,0,4,1}`, reading `{0,2,6,4}`, status `{1,6,4,1}`, trend `{0,8,6,3}`
- landscape: clock `{4,0,4,1}`, reading `{0,1,6,3}`, status `{1,4,4,1}`, trend `{6,1,6,4}`

- [ ] **Step 1: Failing test** `defaultGridLayout is valid in both orientations`: `sanitizeGridLayout(defaultGridLayout(o), o)` deep-equals `defaultGridLayout(o)` for both.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** with the cells above.
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat: express the automatic monitor layout in grid cells`.

### Task 3: Save the layout in settings

**Files:**
- Modify: `src/features/settings/types.ts` (Settings + DEFAULT_SETTINGS)
- Modify: `src/features/settings/helpers/migrateSettings.ts`
- Test: `src/features/settings/helpers/__tests__/migrateSettings.test.ts`

**Interfaces:**
- Consumes: `GridLayout`, `sanitizeGridLayout` from Task 1.
- Produces: `Settings.monitorLayout: { portrait: GridLayout | null; landscape: GridLayout | null }`, default both `null`.

- [ ] **Step 1: Failing tests:** `migrateSettings({})` → `monitorLayout` `{portrait:null, landscape:null}`; a valid portrait layout survives; a broken landscape layout becomes `null` while a valid portrait one stays; `monitorLayout: "junk"` → both `null`.
- [ ] **Step 2: Run** `npm test -- migrateSettings` → FAIL.
- [ ] **Step 3: Implement**: add the field and default; in `migrateSettings`, rebuild `monitorLayout` from `sanitizeGridLayout(stored.monitorLayout?.portrait, "portrait")` and the landscape equivalent.
- [ ] **Step 4: Run** → PASS; `npx tsc --noEmit` clean.
- [ ] **Step 5: Commit** `feat: store a custom monitor layout per orientation`.

### Task 4: Render a custom layout on the monitor

**Files:**
- Modify: `src/features/monitor/helpers/grid.ts` (frames + font fitting)
- Modify: `src/features/monitor/helpers/layout.ts` (export `readingWidthEm`, `MAX_READING_FONT`, `LINE_HEIGHT_RATIO`)
- Modify: `src/features/monitor/components/MonitorView.tsx`, `GlucoseDisplay.tsx` (status as its own element), `Clock.tsx` (font size + position props), `containers/MonitorContainer.tsx`
- Test: `src/features/monitor/helpers/__tests__/grid.test.ts`

**Interfaces:**
- Consumes: Tasks 1–3.
- Produces:
  - `interface Frame { x: number; y: number; width: number; height: number }`
  - `gridFrames(layout: GridLayout, area: Frame, orientation: Orientation): Record<ElementId, Frame>`
  - `readingFontForFrame(frame: Frame, unit: "mgdl" | "mmol"): number` — largest font where `readingWidthEm(unit) * font + READING_SIDE_PADDING <= width` and `font * LINE_HEIGHT_RATIO <= height`, capped at `MAX_READING_FONT`, no lower floor.
  - `lineFontForFrame(frame: Frame, min: number): number` — `max(min, floor(height / 1.4))`; status uses `min = 16`, clock `min = 12`.
  - `gridArea(screen: {width; height}, insets, snoozeBand: number, warningBand: number): Frame`
  - `MonitorView` new prop `customLayout: GridLayout | null` and `orientation: Orientation`.

- [ ] **Step 1: Failing tests:**
  - `framesScaleWithArea`: default portrait layout in area `{0,0,390,700}` → reading frame `{0, 2*700/12, 390, 4*700/12}`; in `{0,0,820,1100}` every frame lies inside the area.
  - `framesWithWarningBand`: `gridArea({390,844}, insets 0, 64, 120)` height = 844 − 64 − 120; frames from it end above `844 − 64 − 120`.
  - `readingFontFitsMmol`: frame `{0,0,240,200}` mmol → `font * readingWidthEm("mmol") + 40 <= 240`.
  - `lineFontForFrame({..height 10}, 16)` → 16.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** the helpers.
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Wire the view:** `MonitorContainer` picks `settings.monitorLayout[orientation]` (`orientation = width > height ? "landscape" : "portrait"`). When it is non-null, `MonitorView` renders each visible element absolutely in its frame (reading via `GlucoseDisplay` with `readingFontForFrame`, status as a separate text with `lineFontForFrame(..,16)` and the status color, trend via `TrendLine` with the frame size, clock with `lineFontForFrame(..,12)`); Snooze stays in a bottom band of `SNOOZE_HEIGHT`; warnings render in a band measured with `onLayout` and passed back as `warningBand` to `gridArea`. Null layout → today's code path unchanged.
- [ ] **Step 6: Verify** on the iOS simulator with a layout written into settings by hand (temporary dev code, not committed): elements sit in their frames; with the clock off its spot stays empty; rotating uses the landscape layout or the automatic one.
- [ ] **Step 7: Commit** `feat: render a custom layout on the monitor`.

### Task 5: The layout editor

**Files:**
- Modify: `package.json` (`npx expo install react-native-reanimated react-native-worklets`)
- Modify: `src/app/_layout.tsx` (wrap in `GestureHandlerRootView style={{ flex: 1 }}`; add `<Stack.Screen name="monitor-layout" options={{ presentation: "fullScreenModal" }} />` inside the credentials-guarded group)
- Create: `src/app/monitor-layout.tsx`
- Create: `src/features/monitorLayout/containers/MonitorLayoutContainer.tsx`
- Create: `src/features/monitorLayout/components/LayoutEditorView.tsx`, `EditableElement.tsx`
- Create: `src/features/monitorLayout/helpers/sampleReading.ts`

**Interfaces:**
- Consumes: `defaultGridLayout`, `moveRect`, `resizeRect`, `gridFrames`, `gridArea`, `MIN_SIZE`, `GRID` (Tasks 1–4); `useSettingsContext().update`.
- Produces: route `/monitor-layout`.

Behavior (all from the spec):
- Starts from `settings.monitorLayout[orientation] ?? defaultGridLayout(orientation)`; edits a local copy.
- Shows a static monitor preview with a sample reading (`sampleReading.ts`: 112 mg/dL, arrow "→", delta "+2", status "2 min ago"; in range so no alarm colors). Builder's call made: sample reading, not live data, so the editor never starts a second CGM poll.
- Grid dots in `theme.textTertiary` at 30% opacity; each element gets a dashed `theme.textSecondary` outline and an 24×24 resize handle bottom-right.
- Pan on an element moves it; pan on the handle resizes it. Both snap per cell during the drag (reanimated shared values, worklet rounding to cells), and on release call `moveRect`/`resizeRect`; `null` → animate back to the last valid rect + `Haptics.notificationAsync(Warning)`. Each cell crossed → `Haptics.selectionAsync()`.
- Elements turned off in Settings render at 40% opacity with the label "Off in Settings" and stay movable.
- Top bar: Reset (sets the local copy to `defaultGridLayout` and marks the orientation as automatic), Cancel (`router.back()`), Done (saves: `update({ monitorLayout: { ...settings.monitorLayout, [orientation]: isAutomatic ? null : local } })`, then `router.back()`).
- One-line hints under the bar: "Rotate your phone to edit the other orientation" and "Warnings appear above Snooze and make the layout smaller while they show".
- Rotating mid-edit: builder's call made — the editor discards the unsaved edit for the old orientation and loads the new orientation's layout.

- [ ] **Step 1: Install** reanimated + worklets with `npx expo install`; confirm `app.json` needs no plugin for reanimated 4 under SDK 58 (check `https://docs.expo.dev/versions/v58.0.0/sdk/reanimated/`); `npx tsc --noEmit` clean.
- [ ] **Step 2: Build the route, container and views** as above.
- [ ] **Step 3: Rebuild the native app** (`npx expo run:ios`, the existing simulator build lacks reanimated) and verify on the simulator: move, resize, refused overlap snaps back with haptic, Reset, Cancel, Done persists across an app restart, landscape editing, hidden clock dimmed and blocking its cells.
- [ ] **Step 4: Commit** `feat: add the monitor layout editor`.

### Task 6: Settings entry and strings

**Files:**
- Modify: `src/features/settings/components/DisplaySection.tsx` (NavRow "Monitor layout" → value "Automatic"/"Custom", `onPress` → `router.push("/monitor-layout")`; wire through `SettingsView`/`SettingsContainer` as `onOpenLayoutEditor`)
- Modify: `src/shared/i18n/{en,de,es,fr,it,ro}.json`

Strings (`settings.monitorLayout`, `settings.layoutAutomatic`, `settings.layoutCustom`, `settings.info.monitorLayout`, `layoutEditor.reset`, `layoutEditor.cancel`, `layoutEditor.done`, `layoutEditor.rotateHint`, `layoutEditor.warningsHint`, `layoutEditor.offInSettings`), English:
- "Monitor layout", "Automatic", "Custom", "Move and resize what the monitor shows. Snooze and warnings always stay at the bottom.", "Reset", "Cancel", "Done", "Rotate your phone to edit the other orientation", "Warnings appear above Snooze and make the layout smaller while they show", "Off in Settings"
- Translate into de, es, fr, it, ro in sentence case, matching each file's existing wording for "Snooze" and "Settings".

- [ ] **Step 1:** Add the strings; replace any hard-coded editor text from Task 5 with `t(...)`.
- [ ] **Step 2:** Add the row; the value reflects the current orientation's layout.
- [ ] **Step 3: Verify** `npx tsc --noEmit`, `npx expo lint`, `npm test` pass; open the editor from Settings on the simulator in English and Romanian.
- [ ] **Step 4: Commit** `feat: open the monitor layout editor from settings`.
