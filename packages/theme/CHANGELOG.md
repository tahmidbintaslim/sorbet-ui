# @sorbet-ui/theme

## 0.1.1

### Patch Changes

- 2d37c1d: `schemeSx` now returns `SchemeSx`, the function form of MUI's `SxProps<Theme>`, so `sx={schemeSx(...)}` type-checks with React 19.3 types and newer csstype. The runtime value is unchanged.
