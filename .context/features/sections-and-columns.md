# Feature: Sections & Multi-Column Layout

## Goal
Divide the dashboard into named sections, each with N independent columns. Each column is its own GridStack instance.

## Behaviour
- Sections are added via `SectionTemplates` (1-col, 2-col splits, 3-col).
- Each column gets its own `<div>` and its own `GridStack.init()` call inside `DashboardSection`.
- Widgets cannot be dragged between columns or sections (hard boundary by design).
- Sections can be reordered (move up/down) and removed.
- Per-section option overrides (via gear icon) merge with global defaults.

## Implementation files
- [src/components/DashboardSection.jsx](../../src/components/DashboardSection.jsx) — renders section + columns + per-column GridStack
- [src/components/SectionTemplates.jsx](../../src/components/SectionTemplates.jsx) — template picker
- [src/components/GridDashboard.jsx](../../src/components/GridDashboard.jsx) — manages section array, exposes imperative API

## Open questions / experiments to try
- What happens if we try to move a widget between columns with a custom drag handler?
- Can GridStack nested grids be used instead of separate instances?
- `collapseEmpty` behaviour in Builder vs Preview — is the current approach correct?
