import { useEffect, useRef, useState } from 'react';
import { GridStack } from 'gridstack';
import { HelpTip } from './HelpTip';

const TEMPLATES = [
  { label: 'Short (1 row)', icon: '&#9644;', gs: { w: 12, h: 1 }, help: 'A short 1-row widget. Good for single-value KPIs or status indicators.' },
  { label: 'Standard (2 rows)', icon: '&#9632;', gs: { w: 12, h: 2 }, help: 'A standard 2-row widget. Suitable for charts, summary cards, or compact tables.' },
  { label: 'Medium (3 rows)', icon: '&#9632;&#9632;', gs: { w: 12, h: 3 }, help: 'A 3-row widget. Great for detailed charts, tables, or multi-metric panels.' },
  { label: 'Tall (4 rows)', icon: '&#9646;', gs: { w: 12, h: 4 }, help: 'A tall 4-row widget. Works well for vertical lists, feeds, or tall charts.' },
  { label: 'Large (6 rows)', icon: '&#9724;', gs: { w: 12, h: 6 }, help: 'A large 6-row widget. Ideal for dashboards with dense data visualizations.' },
];

export default function WidgetLibrary() {
  const [collapsed, setCollapsed] = useState(false);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    const timer = setTimeout(() => {
      try {
        GridStack.setupDragIn('.widget-template', {
          appendTo: 'body',
          helper: 'clone',
        });
      } catch {
        // Grid may not be initialized yet
      }
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="panel-section">
      <div className="panel-header" onClick={() => setCollapsed(!collapsed)}>
        <span>
          Widget Library
          <HelpTip text="Pre-built widget templates you can drag directly into a column. Each template has a different height. Widgets always span the full column width. Grab one and drop it onto a column." />
        </span>
        <span className={`chevron ${collapsed ? 'collapsed' : ''}`}>&#9660;</span>
      </div>
      <div className={`panel-body ${collapsed ? 'collapsed' : ''}`}>
        <div className="widget-library-items">
          {TEMPLATES.map((t, i) => (
            <div
              key={i}
              className="grid-stack-item widget-template"
              gs-w={t.gs.w}
              gs-h={t.gs.h}
              gs-id={`lib-${i}`}
            >
              <div className="template-row">
                <div
                  className="template-icon"
                  dangerouslySetInnerHTML={{ __html: t.icon }}
                />
                <HelpTip text={t.help} />
              </div>
              <div>{t.label}</div>
              <div style={{ fontSize: 10, opacity: 0.7 }}>
                h={t.gs.h}
              </div>
            </div>
          ))}
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
          Drag items above into the grid
        </div>
      </div>
    </div>
  );
}
