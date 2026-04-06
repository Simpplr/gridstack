import { useState } from 'react';
import { HelpTip } from './HelpTip';

const SCENARIOS = [
  {
    id: 'scenario-baseline',
    title: 'Baseline — All Filled',
    desc: '2-col layout with realistic tiles. Starting point.',
    sections: [
      {
        id: 'sc-base',
        templateId: '2-col-50-50',
        label: 'Overview',
        desc: '50% / 50%',
        columns: [
          {
            id: 'sc-base-c0', width: 6,
            initialWidgets: [
              { id: 'sc-b-1', x: 0, y: 0, w: 12, h: 2, content: 'Total Revenue', type: 'metric' },
              { id: 'sc-b-2', x: 0, y: 2, w: 12, h: 4, content: 'Monthly Trend', type: 'chart' },
              { id: 'sc-b-3', x: 0, y: 6, w: 12, h: 3, content: 'Summary Notes', type: 'text' },
            ]
          },
          {
            id: 'sc-base-c1', width: 6,
            initialWidgets: [
              { id: 'sc-b-4', x: 0, y: 0, w: 12, h: 5, content: 'Top Performers', type: 'table' },
              { id: 'sc-b-5', x: 0, y: 5, w: 12, h: 2, content: 'Active Users', type: 'metric' },
              { id: 'sc-b-6', x: 0, y: 7, w: 12, h: 2, content: 'Conversion Rate', type: 'metric' },
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'scenario-rbac',
    title: 'RBAC — 2 Tiles Excluded',
    desc: 'Right column has 2 excluded tiles. Switch Preview + column height strategy to explore.',
    sections: [
      {
        id: 'sc-rbac',
        templateId: '2-col-50-50',
        label: 'Dashboard',
        desc: '50% / 50%',
        columns: [
          {
            id: 'sc-rbac-c0', width: 6,
            initialWidgets: [
              { id: 'sc-r-1', x: 0, y: 0, w: 12, h: 2, content: 'Total Revenue', type: 'metric' },
              { id: 'sc-r-2', x: 0, y: 2, w: 12, h: 4, content: 'Monthly Trend', type: 'chart' },
              { id: 'sc-r-3', x: 0, y: 6, w: 12, h: 3, content: 'Summary Notes', type: 'text' },
            ]
          },
          {
            id: 'sc-rbac-c1', width: 6,
            initialWidgets: [
              { id: 'sc-r-4', x: 0, y: 0, w: 12, h: 5, content: 'Top Performers', type: 'table' },
              { id: 'sc-r-5', x: 0, y: 5, w: 12, h: 2, content: 'Admin Analytics', type: 'metric', excluded: true },
              { id: 'sc-r-6', x: 0, y: 7, w: 12, h: 2, content: 'Internal Metrics', type: 'metric', excluded: true },
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'scenario-empty-col',
    title: 'Empty Column — 3-Col',
    desc: 'Middle column is empty. Try collapseEmpty in Display options.',
    sections: [
      {
        id: 'sc-empty',
        templateId: '3-col',
        label: 'Three Column Layout',
        desc: '33% / 33% / 33%',
        columns: [
          {
            id: 'sc-empty-c0', width: 4,
            initialWidgets: [
              { id: 'sc-e-1', x: 0, y: 0, w: 12, h: 2, content: 'Revenue', type: 'metric' },
              { id: 'sc-e-2', x: 0, y: 2, w: 12, h: 4, content: 'Sales Trend', type: 'chart' },
            ]
          },
          { id: 'sc-empty-c1', width: 4, initialWidgets: [] },
          {
            id: 'sc-empty-c2', width: 4,
            initialWidgets: [
              { id: 'sc-e-3', x: 0, y: 0, w: 12, h: 3, content: 'Notes', type: 'text' },
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'scenario-nodata',
    title: 'No-Data Tiles — Try Strategies',
    desc: '2 tiles in left column marked as No Data. Switch strategy in Whitespace Options.',
    sections: [
      {
        id: 'sc-nodata',
        templateId: '2-col-50-50',
        label: 'Analytics',
        desc: '50% / 50%',
        columns: [
          {
            id: 'sc-nd-c0', width: 6,
            initialWidgets: [
              { id: 'sc-n-1', x: 0, y: 0, w: 12, h: 2, content: 'Revenue', type: 'metric' },
              { id: 'sc-n-2', x: 0, y: 2, w: 12, h: 4, content: 'Regional Breakdown', type: 'chart', noData: true },
              { id: 'sc-n-3', x: 0, y: 6, w: 12, h: 5, content: 'Detailed Report', type: 'table', noData: true },
            ]
          },
          {
            id: 'sc-nd-c1', width: 6,
            initialWidgets: [
              { id: 'sc-n-4', x: 0, y: 0, w: 12, h: 4, content: 'Performance Chart', type: 'chart' },
              { id: 'sc-n-5', x: 0, y: 4, w: 12, h: 2, content: 'Active Users', type: 'metric' },
              { id: 'sc-n-6', x: 0, y: 6, w: 12, h: 3, content: 'Overview', type: 'text' },
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'scenario-async',
    title: 'Async Loading — Mixed Delays',
    desc: 'Tiles load at 1s, 2s, 3s. Test sizeToContent + float behavior.',
    sections: [
      {
        id: 'sc-async',
        templateId: '1-col',
        label: 'Live Dashboard',
        desc: '100%',
        columns: [
          {
            id: 'sc-async-c0', width: 12,
            initialWidgets: [
              { id: 'sc-a-1', x: 0, y: 0, w: 12, h: 2, content: 'Current Users', type: 'metric' },
              { id: 'sc-a-2', x: 0, y: 2, w: 12, h: 2, content: 'Revenue Today', type: 'async-metric', asyncDelay: 1 },
              { id: 'sc-a-3', x: 0, y: 4, w: 12, h: 3, content: 'Hourly Trend', type: 'async-chart', asyncDelay: 2 },
              { id: 'sc-a-4', x: 0, y: 7, w: 12, h: 3, content: 'Daily Breakdown', type: 'async-chart', asyncDelay: 3 },
            ]
          }
        ]
      }
    ]
  },
];

// ── Flex layout scenarios ────────────────────────────────────────────────────
// Widgets have real x/w values (not forced to 12/0) so they sit side-by-side.
//
// Layout used across all three flex scenarios:
//
//  [  chart w:8  h:4  ][metric w:4 h:2]
//                      [metric w:4 h:2]
//  [metric w:4 h:2][metric w:4 h:2][metric w:4 h:2]
//  [         table w:12 h:5              ]
//
const FLEX_WIDGETS_BASELINE = [
  { id: 'fl-1', x: 0, y: 0, w: 8, h: 4, type: 'chart',  content: 'Revenue Trend' },
  { id: 'fl-2', x: 8, y: 0, w: 4, h: 2, type: 'metric', content: 'Total Revenue' },
  { id: 'fl-3', x: 8, y: 2, w: 4, h: 2, type: 'metric', content: 'Active Users' },
  { id: 'fl-4', x: 0, y: 4, w: 4, h: 2, type: 'metric', content: 'Conversion Rate' },
  { id: 'fl-5', x: 4, y: 4, w: 4, h: 2, type: 'metric', content: 'Bounce Rate' },
  { id: 'fl-6', x: 8, y: 4, w: 4, h: 2, type: 'metric', content: 'Avg Session' },
  { id: 'fl-7', x: 0, y: 6, w: 12, h: 5, type: 'table', content: 'Full Performance Report' },
];

const FLEX_SCENARIOS = [
  {
    id: 'scenario-flex-baseline',
    tag: 'flex',
    title: 'Flex — Baseline Layout',
    desc: 'Free-flow section with mixed-width widgets. Drag widgets and resize widths with the east/west handles.',
    sections: [
      {
        id: 'sc-flex-base',
        templateId: 'flex',
        label: 'Flex Dashboard',
        desc: 'Free-flow, variable widths',
        columns: [{ id: 'sc-flex-base-c0', width: 12, initialWidgets: FLEX_WIDGETS_BASELINE }],
      },
    ],
  },
  {
    id: 'scenario-flex-rbac',
    tag: 'flex',
    title: 'Flex — RBAC: 3 Tiles Excluded',
    desc: 'The chart and two metrics are audience-excluded. Switch to Preview → compare Reflow (tiles compact up) vs Preserve Gap (holes remain).',
    sections: [
      {
        id: 'sc-flex-rbac',
        templateId: 'flex',
        label: 'Flex — RBAC Excluded',
        desc: 'Free-flow, variable widths',
        columns: [
          {
            id: 'sc-flex-rbac-c0',
            width: 12,
            initialWidgets: [
              { id: 'fl-r-1', x: 0, y: 0, w: 8, h: 4, type: 'chart',  content: 'Revenue Trend', excluded: true },
              { id: 'fl-r-2', x: 8, y: 0, w: 4, h: 2, type: 'metric', content: 'Total Revenue' },
              { id: 'fl-r-3', x: 8, y: 2, w: 4, h: 2, type: 'metric', content: 'Active Users' },
              { id: 'fl-r-4', x: 0, y: 4, w: 4, h: 2, type: 'metric', content: 'Conversion Rate', excluded: true },
              { id: 'fl-r-5', x: 4, y: 4, w: 4, h: 2, type: 'metric', content: 'Bounce Rate', excluded: true },
              { id: 'fl-r-6', x: 8, y: 4, w: 4, h: 2, type: 'metric', content: 'Avg Session' },
              { id: 'fl-r-7', x: 0, y: 6, w: 12, h: 5, type: 'table', content: 'Full Performance Report' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'scenario-flex-nodata',
    tag: 'flex',
    title: 'Flex — No-Data: Gap vs Reflow vs Collapse',
    desc: 'The large chart and the summary table have no data. Switch strategy in the Whitespace Options panel to see how each option behaves in a free-flow grid.',
    sections: [
      {
        id: 'sc-flex-nd',
        templateId: 'flex',
        label: 'Flex — No-Data Strategies',
        desc: 'Free-flow, variable widths',
        columns: [
          {
            id: 'sc-flex-nd-c0',
            width: 12,
            initialWidgets: [
              { id: 'fl-n-1', x: 0, y: 0, w: 8, h: 4, type: 'chart',  content: 'Revenue Trend', noData: true },
              { id: 'fl-n-2', x: 8, y: 0, w: 4, h: 2, type: 'metric', content: 'Total Revenue' },
              { id: 'fl-n-3', x: 8, y: 2, w: 4, h: 2, type: 'metric', content: 'Active Users' },
              { id: 'fl-n-4', x: 0, y: 4, w: 4, h: 2, type: 'metric', content: 'Conversion Rate' },
              { id: 'fl-n-5', x: 4, y: 4, w: 4, h: 2, type: 'metric', content: 'Bounce Rate' },
              { id: 'fl-n-6', x: 8, y: 4, w: 4, h: 2, type: 'metric', content: 'Avg Session' },
              { id: 'fl-n-7', x: 0, y: 6, w: 12, h: 5, type: 'table', content: 'Full Performance Report', noData: true },
            ],
          },
        ],
      },
    ],
  },
];

export default function ScenariosPanel({ onLoad }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="panel-section">
      <div className="panel-header" onClick={() => setCollapsed(!collapsed)}>
        <span>
          Scenario Presets
          <HelpTip text="Pre-built dashboard configurations for exploring whitespace and layout problems. Loading a scenario replaces the current dashboard." />
        </span>
        <span className={`chevron ${collapsed ? 'collapsed' : ''}`}>&#9660;</span>
      </div>
      <div className={`panel-body ${collapsed ? 'collapsed' : ''}`}>
        <div style={{ fontSize: 10, color: 'var(--text-secondary)', marginBottom: 8 }}>
          Load a preset to start exploring a specific scenario:
        </div>

        <div className="scenario-group-label">Column Layouts</div>
        <div className="scenario-list">
          {SCENARIOS.map((s) => (
            <div key={s.id} className="scenario-card" onClick={() => onLoad(s.sections)}>
              <div className="scenario-title">{s.title}</div>
              <div className="scenario-desc">{s.desc}</div>
            </div>
          ))}
        </div>

        <div className="scenario-group-label" style={{ marginTop: 10 }}>Flex Layout</div>
        <div className="scenario-list">
          {FLEX_SCENARIOS.map((s) => (
            <div key={s.id} className="scenario-card scenario-card-flex" onClick={() => onLoad(s.sections)}>
              <div className="scenario-title">{s.title}</div>
              <div className="scenario-desc">{s.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
