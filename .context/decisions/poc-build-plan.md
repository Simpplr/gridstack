# POC Build Plan

_Written: 2026-03-31_

## Problems being explored

1. **Scenario A — Audience/RBAC tiles (never rendered)**
   Backend doesn't return these tiles for this user. They simply don't exist in the FE. The section/column was designed assuming those tiles would be there. Result: a column ends up shorter than its siblings, or entirely empty. This is a **structural gap problem** — nothing to hide/show, just fewer tiles than the layout expected.
   Options to explore: do nothing (whitespace) / independent column heights / collapseEmpty / "no content here" placeholder fill.

2. **Scenario B — Data-empty tiles (FE decides to hide)**
   Tile IS returned from backend but has no data. Currently hidden "the other way" (likely CSS). The question is *how* to hide it and what the layout consequence is:
   - `visibility:hidden` / `opacity:0` → tile stays in grid, full gap preserved
   - `display:none` → tile collapses but GridStack doesn't reflow (unpredictable gaps)
   - Render a minimal "no data" card (h:2) → layout stable, minimal gap
   - Remove from GridStack → other tiles reflow up, no wasted space

3. **Whitespace from unequal column fill** — a 2-col or 3-col section where one column has fewer tiles than another. Section height = tallest column, shorter columns have empty space at the bottom. No product decision yet.

3. **Late-loading / dynamic tile height** — some tiles don't know their height at render time (they fetch data from an API). During load they show a skeleton; after load their content height becomes known. Need to understand how GridStack reacts to height changes and whether sizeToContent is viable.

4. **Design team can't use Figma** to evaluate these scenarios because the constraints are GridStack-specific and interaction-based.

---

## What exists (do NOT rebuild)

- Section + multi-column layout, one GridStack per column ✅
- Builder ↔ Preview toggle ✅
- All GridStack options with help text ✅
- Per-section option overrides ✅
- Widget drag-from-library, add via form ✅
- Save / Load JSON, compact, enable/disable ✅
- collapseEmpty (fully-empty columns collapse in Preview) ✅
- Event log ✅

---

## Build plan

### Epic 1 — Cleanup (do first, unblocks everything)

| Task | What | Why |
|------|------|-----|
| 1.1 | Remove 3 debug `fetch` calls from `DashboardSection.jsx` (lines 48, 183, 226) | These call localhost:7594 and will fail silently for everyone else using this POC |
| 1.2 | Reorganize GridOptionsPanel into groups with conflict warnings | Flat list of 14 options is hard to reason about |
| 1.3 | Section inline label editing | Design team needs to label what each section represents |
| 1.4 | Section background color — simple preset palette (6-8 colors + none) | User said sections have backgrounds in the real product; needed for realistic Preview |

**Option groups:**
- **Layout**: column, cellHeight, margin, minRow, maxRow
- **Behavior**: float, animate, sizeToContent
- **Interaction**: staticGrid, disableDrag, disableResize, removable
- **Display**: rtl, alwaysShowResizeHandle, collapseEmpty

**Conflict warnings to add:**
- `staticGrid: true` → flag that disableDrag and disableResize are redundant
- `staticGrid: true` + `removable: true` → flag removable has no effect (requires drag)
- `disableDrag: true` + `removable: true` → conflict (removable needs drag)
- `float: true` + compact action → flag compact is a no-op when float is enabled
- `sizeToContent: true` + fixed cellHeight → note: cellHeight becomes row unit only, not display height

---

### Epic 2 — Whitespace exploration (core POC goal)

Split into two sub-problems that need separate controls.

#### 2A — Scenario A: RBAC tiles (absent tiles)
Simulate: mark certain widgets as "not rendered for this user" (audience-excluded). In Preview, those widgets are simply absent — as if the backend never returned them. The column has fewer tiles.

| Task | What |
|------|------|
| 2A.1 | Add **audience exclusion** toggle on each widget in Builder (eye-off icon). Builder still shows the widget (ghost style) so the designer can manage it. |
| 2A.2 | Add **Column height strategy** selector (per section or global): **Equal heights** (current default, section height = tallest column) / **Independent heights** (each column shrinks to its own content) |
| 2A.3 | In Preview: excluded widgets are simply not rendered. Column height strategy applies. A "N tiles excluded" badge shows per section. |
| 2A.4 | `collapseEmpty` already handles fully-empty columns — make sure it works correctly with excluded tiles |

#### 2B — Scenario B: Data-empty tiles (FE-hidden)
Simulate: widget is in the grid but "has no data." Show 4 different hide strategies side-by-side or as a per-widget dropdown.

| Task | What |
|------|------|
| 2B.1 | Add **no-data behaviour** option per widget (or global): **Remove + reflow** (default — grid.removeWidget → tiles compact up) / **Preserve gap** (visibility:hidden, space kept) / **Collapse** (display:none, GridStack unaware — included to show why it's problematic) |
| 2B.2 | A "simulate no data" toggle on each widget so you can toggle it on/off in Builder and see the effect immediately in Preview |
| 2B.3 | Visual marker in Builder — widgets in "no data" mode show a different colour + "no data" label |

---

### Epic 3 — Async / late-height tile simulation

| Task | What |
|------|------|
| 3.1 | Add widget **type** selector to AddWidgetPanel: Metric, Chart, Text, Table, Async-Metric, Async-Chart |
| 3.2 | Async widgets: render as skeleton (loading spinner + grey bars) for a configurable delay (1s / 2s / 3s / 5s), then "load" and reveal content which may be taller than skeleton |
| 3.3 | Test `sizeToContent` with async widgets — what does GridStack do when height changes after initial render? Does it reflow correctly? |
| 3.4 | Test `float` on/off during async height changes — with float off, does the grid push tiles down correctly when an async tile above them grows? |
| 3.5 | Visual indicator on widgets: "loaded in Xs" label on async tiles after they resolve |

**Concrete async height scenarios to demonstrate:**
- Skeleton h:2 → loaded h:4 with float:off → other tiles below should push down
- Skeleton h:2 → loaded h:4 with float:on → tiles below do NOT move (floating)
- Multiple async tiles loading at different times → what does the layout look like mid-load?

---

### Epic 4 — Representative tile designs (for realistic Preview)

Replace the current debug-info boxes with tiles that look like real dashboard content.

| Widget type | Visual | Default h |
|-------------|--------|-----------|
| Metric card | Large number + label + trend indicator | 2 |
| Chart | Placeholder chart area with x/y axes | 4 |
| Text block | Paragraph lines | 3 |
| Table | Header row + data rows | 5 |
| Async Metric | Skeleton → Metric card after delay | 2→2 (content may not change height) |
| Async Chart | Skeleton → Chart after delay | 3→5 (height grows on load) |

In Builder: show widget type label and controls. In Preview: render the realistic placeholder.

---

### Epic 5 — Scenario presets (so design team can start fast)

Pre-built dashboard configurations that demonstrate the key problem scenarios:

1. **"All filled"** — 2-col 50/50, both columns fully loaded, no gaps
2. **"One empty column"** — 3-col, middle column has no tiles
3. **"RBAC: 2 tiles hidden"** — 2-col, right column has 2 tiles hidden
4. **"Async load"** — mixed tiles, 3 async at different delays
5. **"Mixed heights"** — tiles of varying heights in adjacent columns

Load these via the existing JSON load mechanism, or add a "Scenarios" sidebar panel.

---

## Implementation order

1. Epic 1 (cleanup) — removes noise, makes the codebase clean for the rest
2. Epic 4 (tile designs) — makes everything else look realistic, referenced by all other epics
3. Epic 2 (whitespace + hidden tiles) — the primary POC question
4. Epic 3 (async tiles) — the secondary POC question
5. Epic 5 (scenario presets) — makes the tool immediately usable for the design team without needing to set up state manually

---

## Open question (doesn't block building, but shapes Epic 2 priority)

In the current product: when a tile is hidden for a user, what actually happens to the DOM — is it removed entirely, or hidden with CSS? If there's already a production behaviour, that should be the default in the whitespace strategy toggle, with the alternative shown as the "what if we changed it" option.
