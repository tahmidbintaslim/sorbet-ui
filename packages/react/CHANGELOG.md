# @sorbet-ui/react

## 0.2.0

### Minor Changes

- 7f87395: Fix component styles that were silently dropped, and make Table work without extra state.

  - Sizes, paddings and radii now apply in every variant of TextField, Select, Autocomplete, DatePicker, Alert, Badge, Card, Chip, Dialog, Drawer, Popover and Pagination. All four inputs share the same heights: 24, 32, 40, 48 and 56px.
  - Solid inputs use a light tint of their color instead of a full fill, so text and labels stay readable.
  - Popover no longer adds its own padding. If you relied on it, add padding to the content.
  - Dialog respects `fullScreen` and MUI's `maxWidth`, and keeps space between the title and the content.
  - `disableAnimation` now works on Dialog, Drawer and Popover.
  - Table sorts and selects by itself when `sortBy` or `selected` is not passed. Clicking a checkbox no longer triggers `onRowClick`, and the page stays in range when the data shrinks. `index` in callbacks is now the row's index in `data`.
  - Radio, Checkbox and Switch: clearer unchecked borders and consistent label spacing.
  - Badge has a `dot` variant. Alert accepts MUI's `severity` (`error` maps to `danger`).

- 3c3aa89: Add six components, and name dialogs properly.

  - `toast()` and `Toaster`: call it from anywhere, with undo, loading and promise support.
  - `NumberInput`: plus and minus buttons, limits, steps and fixed decimals.
  - `CodeInput`: one-time code field that takes paste and codes filled in from a text message.
  - `FileUpload`: drop zone and picker that checks type, size and count.
  - `CommandPalette`: searchable actions with an optional Ctrl/Cmd shortcut.
  - `EmptyState`: icon, title, next step and button.
  - `aria-label` on Dialog now names the dialog itself instead of its wrapper.

### Patch Changes

- 3c3aa89: The label of a `solid` text field, select, autocomplete or date picker now floats above the fill instead of sitting half on it.

## 0.1.1

### Patch Changes

- fa0febd: TextField: the resting label of a soft field now meets WCAG AA contrast on the dark hover surface.
- Updated dependencies [2d37c1d]
  - @sorbet-ui/theme@0.1.1
