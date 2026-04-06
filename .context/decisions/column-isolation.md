# Decision: One GridStack instance per column (hard column boundary)

**Date:** 2026-03-31 (reconstructed from git history — commit 5c5964d checkpoint)

## Decision
Each column in a section gets its own `GridStack.init()` call rather than sharing a single grid across the section.

## Rationale
- Prevents widgets from flowing between columns automatically, which is the desired UX for a multi-column dashboard.
- Makes per-column configuration overrides straightforward.
- Mirrors how tools like Notion/Confluence lay out sections.

## Trade-offs
- Widgets **cannot** be dragged across column boundaries natively; would require custom DnD logic.
- Each GridStack instance is independent — compacting, saving, and loading must iterate all instances.
- More complex ref management in `GridDashboard` and `DashboardSection`.

## Alternatives considered
- Single GridStack with CSS column masking — rejected because GridStack's internal layout would still treat it as one grid.
- GridStack nested grids — still to be explored as an alternative (see [features/sections-and-columns.md](../features/sections-and-columns.md)).
