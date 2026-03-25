import { useEffect, useRef, useState } from 'react';
import { GridStack } from 'gridstack';
import { HelpTip } from './HelpTip';

const TEMPLATES = [
  { label: 'Small', icon: '&#9632;', gs: { w: 2, h: 1 }, help: 'A compact 2x1 widget. Good for single-value KPIs or status indicators.' },
  { label: 'Medium', icon: '&#9632;&#9632;', gs: { w: 3, h: 2 }, help: 'A 3x2 widget. Suitable for small charts, mini tables, or summary cards.' },
  { label: 'Wide', icon: '&#9644;', gs: { w: 6, h: 2 }, help: 'A 6x2 widget spanning half the grid width. Ideal for bar charts or timelines.' },
  { label: 'Tall', icon: '&#9646;', gs: { w: 2, h: 4 }, help: 'A narrow 2x4 widget. Works well for vertical lists, feeds, or tall charts.' },
  { label: 'Large', icon: '&#9724;', gs: { w: 4, h: 3 }, help: 'A 4x3 widget. Great for detailed charts, tables, or multi-metric panels.' },
  { label: 'Full Row', icon: '&#9609;', gs: { w: 12, h: 2 }, help: 'A 12x2 widget spanning the entire grid width. Use for banners, wide tables, or full-width charts.' },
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
          <HelpTip text="Pre-built widget templates you can drag directly into the grid. Each template has a pre-set width and height. Grab one and drop it onto the dashboard to add it." />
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
                {t.gs.w}x{t.gs.h}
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
