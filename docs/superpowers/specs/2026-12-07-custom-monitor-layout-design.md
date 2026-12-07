# Custom monitor layout: design

Date: 2026-12-07
Status: draft, for approval

## Intent

Users keep asking to arrange the monitor screen their own way. The goal is to let each user
move the data elements on the monitor and choose their sizes, by dragging them on the screen
itself, and save that arrangement.

Spike is an alarm app people rely on at night. However someone arranges the screen, it must
still tell them clearly what their glucose is, whether the data is fresh, and let them snooze
an alarm without looking for the button.

## Goals

- A visual editor where the user drags elements to move them and drags a corner to resize them.
- Elements snap to a grid, so layouts don't overlap and still fit on other phones and tablets.
- Separate layouts for portrait and for landscape (the nightstand view).
- The current automatic layout stays the default. Nobody's monitor changes until they edit it.
- One tap brings back the automatic layout (Reset).

## Non-goals

- Free pixel positioning (no grid). It breaks on other screen sizes and on rotation.
- Moving the arrow or the delta away from the number.
- Custom colors, fonts or new elements. That's a separate feature if people ask for it.
- Shipping through OTA. This ships in a store build (the user's decision); a new native module
  (react-native-reanimated) is allowed.

## Anti-goals (a failure even if it works)

- A layout where the reading, the data status or the Snooze button can be hidden, pushed off
  screen or shrunk until it's hard to read.
- Entering the editor by accident at night (for example by a long press on the monitor).
- A saved layout that comes out broken after an app update, on a different device, or after
  rotating the phone.

## What exists today

- `src/features/monitor/helpers/layout.ts` (`getMonitorLayout`) computes everything from the
  screen size: the reading takes whatever height is left, the trend chart sits under it in
  portrait or beside it in landscape (`split`), the clock reserves `CLOCK_HEIGHT` at the top,
  the snooze button reserves `SNOOZE_HEIGHT` below.
- `MonitorView` renders: `Clock` (absolute, top), `GlucoseDisplay` (number + arrow + delta,
  then the status line), `TrendLine` (SVG), `SnoozeControl`, then the error, the volume warning,
  `CredentialsNotice`, and the night-dim overlay.
- Settings are one `Settings` object in SecureStore (`app_settings`), loaded through
  `migrateSettings`, which fills defaults and repairs older shapes. The Display section already
  has switches for Clock, Delta and Trend line.
- react-native-gesture-handler 3.3 is installed but there is no `GestureHandlerRootView` yet.
  react-native-reanimated is not installed; SDK 58 pairs it with 4.7.1 and
  react-native-worklets 0.13.0 (`npx expo install` resolves these).
- expo-haptics is installed.

## Approaches considered

1. **Free drag anywhere.** Most freedom, but positions saved on one screen overlap or fall off
   on another and on rotation. Rejected.
2. **Drag on the monitor, snapping to a grid.** Chosen. It feels free, but the grid keeps
   elements from overlapping, adapts to any screen as fractions of it, and makes minimum sizes
   easy to enforce. Needs reanimated, so a store build.
3. **A form in Settings (position presets + size sliders, live preview).** Safest and needs no
   native module, but it isn't what users asked for (moving things themselves). Kept as the
   fallback if the drag editor proves too fiddly.

The user picked 2.

## Design

### Elements

Movable and resizable, each a rectangle on the grid:

| Element | Contents | Shown when |
|---|---|---|
| `reading` | number + trend arrow + delta, one block | always |
| `status` | "2 min ago" / "No data" / "Delayed" | always |
| `trend` | the trend chart | Trend line is on |
| `clock` | time of day | Clock is on |

Fixed, not part of the grid:

- **Snooze**: always bottom center, in a reserved band under the grid whenever Snooze is
  enabled, so it's found by feel in the dark.
- **Warnings** (volume too low, credentials rejected, connection error): never movable or
  hideable, and never drawn over an element. While one or more is showing, they take a band of
  their own just above the Snooze band (as tall as their content), and the grid shrinks to the
  space left. Positions stay in cells, so the layout keeps its shape and only gets smaller for as
  long as a warning is up, then grows back. (Call made while leading the feature: the
  alternatives were covering elements, which could hide the reading, or keeping the reading out
  of the bottom rows, a rule users would find arbitrary.)
- The night-dim overlay, as today.

### The grid

- Portrait: 6 columns × 12 rows. Landscape: 12 columns × 6 rows.
- The grid covers the safe area minus the Snooze band (when Snooze is enabled).
- A cell's size comes from the screen, so a layout is stored in cells and works on any device.
- An element rectangle is `{ col, row, w, h }` in cells. Rectangles may not overlap and must lie
  inside the grid.

### Minimum sizes (safety)

| Element | Portrait min (w × h) | Landscape min (w × h) |
|---|---|---|
| `reading` | 4 × 3 | 5 × 3 |
| `status` | 3 × 1 | 4 × 1 |
| `trend` | 4 × 2 | 4 × 2 |
| `clock` | 2 × 1 | 3 × 1 |

Text never drops below 16pt for the status line. The editor refuses a resize below the minimum
(the handle stops) and refuses a move or resize that overlaps (the element snaps back, with a
light haptic).

### Sizing the content inside a rectangle

- `reading`: the largest font where 3 digits (plus the decimal in mmol/L) and the arrow column
  fit the rectangle's width and the line fits its height. This is the same fit as
  `fitReadingFontSize` today, with the rectangle in place of the leftover space, still capped by
  `MAX_READING_FONT`.
- `status`: font from the rectangle height (one line), at least 16pt.
- `clock`: font from the rectangle height.
- `trend`: the chart fills the rectangle.
- Content is centered in its rectangle.

### Hidden elements

If the user turns off Clock or Trend line in Settings, that element isn't drawn on the monitor
and the others keep the positions the user gave them. The empty cells stay empty, so the screen
doesn't rearrange itself. Turning it back on puts it back where it was. With the automatic
layout (no custom layout saved) everything behaves exactly as today.

A hidden element still owns its cells. The editor shows it dimmed, labelled "Off in Settings",
and it can be moved and resized like the others, so nothing else can be dropped onto its spot.
That keeps every saved layout complete and free of overlaps, which is what `migrateSettings`
checks.

### Saving

- `Settings.monitorLayout: { portrait: GridLayout | null; landscape: GridLayout | null }`,
  default `{ portrait: null, landscape: null }`. `null` means the automatic layout.
- `GridLayout = { version: 1; elements: Record<ElementId, { col; row; w; h }> }`.
- `migrateSettings` validates a stored layout: every element present, inside the grid, at
  least its minimum size, no overlaps. An invalid layout becomes `null` (automatic), never a
  broken screen.

### The editor

- Opened from Settings: a new "Monitor layout" row in the Display section, showing
  "Automatic" or "Custom", opens a full-screen route (`/monitor-layout`).
- The editor shows the monitor in the orientation the phone is in, with a sample reading (call
  made while planning: live data would mean a second CGM poll from the editor), the grid dots, and a dashed outline with a
  resize handle in the bottom-right corner of each element.
- Drag an element to move it, drag its handle to resize it. Both snap to the grid while
  dragging, with a light haptic tick per cell.
- Top bar: Reset (back to automatic for this orientation), Cancel, Done.
- To edit the other orientation, the user rotates the phone; the editor shows a one-line hint.
- When the editor first opens on the automatic layout, it starts from the automatic layout
  expressed in grid cells, so the first edit starts from what the user already sees.
- The editor shows the warnings band only as a note ("Warnings appear above Snooze and make the
  layout smaller while they show"), not as space taken from the grid.
- The monitor screen doesn't change during editing: the editor is its own screen, alarms keep
  running underneath as they do on the Settings tab.

### Tech

- Add react-native-reanimated (with react-native-worklets) via `npx expo install`, and wrap the
  root layout in `GestureHandlerRootView`.
- Pure helpers in `src/features/monitor/helpers/grid.ts`: cell size from the screen, rect ↔
  pixels, snapping, overlap, bounds, minimum sizes, validation, and "automatic layout as cells".
- `getMonitorLayout` gains a path for a custom `GridLayout` that returns a rectangle per element.
  `MonitorView` positions elements absolutely when a custom layout is active, and keeps today's
  flow layout otherwise.
- New strings in all six locales.

## Left to the builder

- Exact visual treatment of the editor (outline, handle, grid dots), within the app's current
  style.
- The automatic layout expressed in cells (rounding rules).
- Whether the editor's sample reading is in range or not.
- What Done and Cancel do if the phone is rotated mid-edit (each orientation is saved on its own).
- Whether the status line blinks along with the reading during an urgent alarm.
- Fitting long translated status text by width as well as height.
- Test setup: the repo has no test runner yet. The grid helpers are pure functions and should
  get unit tests.
