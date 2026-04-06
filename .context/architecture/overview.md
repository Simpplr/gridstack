# Architecture Overview

## What this is

A React + GridStack.js POC for building an interactive dashboard builder. Frontend-only, no backend.

## Stack

| Layer | Tech |
|-------|------|
| Framework | React 19 |
| Build | Vite 8 |
| Grid | GridStack 12.4.x |
| Styling | Plain CSS + custom properties |
| State | React hooks only (no external store) |

## Component tree

```
App (state root)
├── Header              — mode toggle (Builder / Preview)
├── Sidebar             — visible in Builder mode only
│   ├── SectionTemplates
│   ├── WidgetLibrary
│   ├── GridOptionsPanel
│   ├── AddWidgetPanel
│   ├── SelectedWidgetPanel
│   └── ActionsPanel
└── Main
    ├── GridDashboard   — imperative ref-based API hub
    │   └── DashboardSection[]
    │       └── GridStack[]  (one per column — hard boundary)
    └── EventLog
```

## Key architectural constraints

- **One GridStack per column**: widgets cannot be dragged across columns or sections.
- **Sections as hard boundaries**: section order is managed in React state; GridStack knows nothing about sections.
- **Imperative API on GridDashboard**: exposes `addWidget`, `save`, `load`, `compact`, etc. via `useImperativeHandle`.
- **Option resolution order**: global defaults → per-section overrides → certain options (column, rtl, animate, alwaysShowResizeHandle) are global-only.
- **Widget IDs**: globally unique counter (`widget-N`) set at creation time.

## State shape (App.jsx)

```js
{
  gridOptions,         // GridStack default config
  sections,            // [{ id, label, columns: [{id}] }]
  sectionOverrides,    // { [sectionId]: partialGridOptions }
  selectedWidgetId,
  activeColumn,        // target column for next add
  mode,                // 'builder' | 'preview'
  events,              // GridStack event stream, capped at 300
}
```
