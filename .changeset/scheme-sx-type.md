---
'@sorbet-ui/theme': patch
---

`schemeSx` now returns `SchemeSx`, the function form of MUI's `SxProps<Theme>`, so `sx={schemeSx(...)}` type-checks with React 19.3 types and newer csstype. The runtime value is unchanged.
