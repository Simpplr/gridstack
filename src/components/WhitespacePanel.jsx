import { useState } from 'react';
import { HelpTip } from './HelpTip';

const STRATEGIES = [
  {
    value: 'reflow',
    label: 'Reflow',
    desc: 'Hidden tile is removed from grid. Tiles below it compact upward. Best user experience — no wasted space.',
    recommended: true,
  },
  {
    value: 'preserve-gap',
    label: 'Preserve Gap',
    desc: 'Tile space is kept. Content is invisible. Layout is identical for all users regardless of data.',
    recommended: false,
  },
  {
    value: 'collapse',
    label: 'Collapse',
    desc: 'Tile is display:none. Grid keeps the space internally but item is hidden. Similar to Preserve Gap visually.',
    recommended: false,
  },
];

export default function WhitespacePanel({ noDataStrategy, onChangeNoDataStrategy }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="panel-section">
      <div className="panel-header" onClick={() => setCollapsed(!collapsed)}>
        <span>
          Whitespace Options
          <HelpTip text="Controls what happens to tiles that have no data to show. Switch to Preview to see the effect. Mark individual tiles as 'No Data' in the Selected Widget panel." />
        </span>
        <span className={`chevron ${collapsed ? 'collapsed' : ''}`}>&#9660;</span>
      </div>
      <div className={`panel-body ${collapsed ? 'collapsed' : ''}`}>
        <div style={{ fontSize: 10, color: 'var(--text-secondary)', marginBottom: 10, lineHeight: 1.5 }}>
          No-Data Tile Strategy — applies in Preview when a tile is marked "No Data"
        </div>
        <div className="ws-strategy-list">
          {STRATEGIES.map((s) => (
            <div
              key={s.value}
              className={`ws-strategy-option${noDataStrategy === s.value ? ' active' : ''}`}
              onClick={() => onChangeNoDataStrategy(s.value)}
            >
              <div className="ws-strategy-header">
                <span className="ws-strategy-label">{s.label}</span>
                {s.recommended && <span className="ws-strategy-badge">recommended</span>}
                {noDataStrategy === s.value && <span className="ws-strategy-check">✓</span>}
              </div>
              <div className="ws-strategy-desc">{s.desc}</div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border-color)', fontSize: 10, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
          <strong style={{ color: 'var(--text-primary)' }}>Excluded (RBAC) tiles</strong> are always fully hidden in Preview regardless of this setting — they are not rendered for this user at all.
        </div>
      </div>
    </div>
  );
}
