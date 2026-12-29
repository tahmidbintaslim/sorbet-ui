---
'@sorbet-ui/react': minor
---

Add six components, and name dialogs properly.

- `toast()` and `Toaster`: call it from anywhere, with undo, loading and promise support.
- `NumberInput`: plus and minus buttons, limits, steps and fixed decimals.
- `CodeInput`: one-time code field that takes paste and codes filled in from a text message.
- `FileUpload`: drop zone and picker that checks type, size and count.
- `CommandPalette`: searchable actions with an optional Ctrl/Cmd shortcut.
- `EmptyState`: icon, title, next step and button.
- `aria-label` on Dialog now names the dialog itself instead of its wrapper.
