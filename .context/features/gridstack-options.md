# Feature: GridStack Options Panel

## Goal
Allow real-time configuration of GridStack options without a page reload.

## Options exposed

| Option | Scope | Notes |
|--------|-------|-------|
| `column` | global-only | 1–12 columns |
| `cellHeight` | global + per-section | px, "auto", or CSS value |
| `margin` | global + per-section | spacing between widgets |
| `float` | global + per-section | free-float vs gravity |
| `animate` | global-only | smooth transitions |
| `staticGrid` | global + per-section | full read-only |
| `disableDrag` | global + per-section | |
| `disableResize` | global + per-section | |
| `removable` | global + per-section | drag-to-trash |
| `maxRow` / `minRow` | global + per-section | grid bounds |
| `rtl` | global-only | right-to-left |
| `sizeToContent` | global + per-section | auto-height from content |
| `alwaysShowResizeHandle` | global-only | |
| `collapseEmpty` | global + per-section | preview-only visual |

## Implementation files
- [src/components/GridOptionsPanel.jsx](../../src/components/GridOptionsPanel.jsx) — UI controls + `GridOptionControls` reused in section gear menus
- [src/App.jsx](../../src/App.jsx) — `gridOptions` state + `sectionOverrides` state

## Status
Working. Per-section overrides merge over global defaults.
