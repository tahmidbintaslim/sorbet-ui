---
'@sorbet-ui/react': minor
---

Fix component styles that were silently dropped, and make Table work without extra state.

- Sizes, paddings and radii now apply in every variant of TextField, Select, Autocomplete, DatePicker, Alert, Badge, Card, Chip, Dialog, Drawer, Popover and Pagination. All four inputs share the same heights: 24, 32, 40, 48 and 56px.
- Solid inputs use a light tint of their color instead of a full fill, so text and labels stay readable.
- Popover no longer adds its own padding. If you relied on it, add padding to the content.
- Dialog respects `fullScreen` and MUI's `maxWidth`, and keeps space between the title and the content.
- `disableAnimation` now works on Dialog, Drawer and Popover.
- Table sorts and selects by itself when `sortBy` or `selected` is not passed. Clicking a checkbox no longer triggers `onRowClick`, and the page stays in range when the data shrinks. `index` in callbacks is now the row's index in `data`.
- Radio, Checkbox and Switch: clearer unchecked borders and consistent label spacing.
- Badge has a `dot` variant. Alert accepts MUI's `severity` (`error` maps to `danger`).
