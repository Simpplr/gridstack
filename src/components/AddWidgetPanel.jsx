import { useState, useEffect } from 'react';
import { OptionLabel, InputGroupLabel } from './HelpTip';

const HELP = {
  autoPosition:
    'When enabled, the widget is placed in the first available row automatically, ignoring the Y value you set.',
  y: 'Row position (0-based from the top). The widget\'s top edge starts at this row index.',
  h: 'Height of the widget in rows. Combined with cellHeight, this determines the pixel height.',
  minH:
    'Minimum height (in rows) the widget can be resized to. Prevents the user from making it shorter than this.',
  maxH:
    'Maximum height (in rows) the widget can be resized to. Prevents the user from making it taller than this.',
  locked:
    'When locked, this widget cannot be pushed or moved by other widgets during drag or resize operations. It stays fixed in place.',
  noMove:
    'Prevents the user from dragging this specific widget. Other widgets can still push it unless it is also locked.',
  noResize:
    'Prevents the user from resizing this specific widget vertically. It stays at its current height.',
  id: 'A unique identifier for this widget (stored as gs-id attribute). Used for save/load and programmatic access. Auto-generated if left empty.',
  content:
    'The display label shown inside the widget. This is the visible text content rendered in the widget body.',
};

const DEFAULT_WIDGET = {
  y: '',
  h: 2,
  w: 12,
  minH: '',
  maxH: '',
  locked: false,
  noMove: false,
  noResize: false,
  autoPosition: true,
  id: '',
  content: '',
  type: 'generic',
  asyncDelay: 2,
};

export default function AddWidgetPanel({ onAdd, activeLabel, isFlex = false }) {
  const [collapsed, setCollapsed] = useState(false);
  const [form, setForm] = useState({ ...DEFAULT_WIDGET });

  useEffect(() => {
    update('w', isFlex ? 6 : 12);
  }, [isFlex]);

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleAdd = () => {
    const widget = {};

    if (!form.autoPosition) {
      if (form.y !== '') widget.y = parseInt(form.y);
    } else {
      widget.autoPosition = true;
    }

    widget.w = parseInt(form.w) || (isFlex ? 6 : 12);
    widget.x = 0;
    widget.h = parseInt(form.h) || 2;

    if (form.minH !== '') widget.minH = parseInt(form.minH);
    if (form.maxH !== '') widget.maxH = parseInt(form.maxH);

    if (form.locked) widget.locked = true;
    if (form.noMove) widget.noMove = true;
    if (form.noResize) widget.noResize = true;

    if (form.id) widget.id = form.id;
    widget.content = form.content || `Widget ${Date.now().toString(36)}`;

    if (form.type && form.type !== 'generic') {
      widget.type = form.type;
      if (form.type === 'async-metric' || form.type === 'async-chart') {
        widget.asyncDelay = form.asyncDelay || 2;
      }
    }

    onAdd(widget);
    setForm({ ...DEFAULT_WIDGET, content: '' });
  };

  return (
    <div className="panel-section">
      <div className="panel-header" onClick={() => setCollapsed(!collapsed)}>
        <span>Add Widget</span>
        <span className={`chevron ${collapsed ? 'collapsed' : ''}`}>&#9660;</span>
      </div>
      <div className={`panel-body ${collapsed ? 'collapsed' : ''}`}>
        {activeLabel ? (
          <div className="active-column-badge">Target: {activeLabel}</div>
        ) : (
          <div style={{ fontSize: 10, color: 'var(--text-secondary)', marginBottom: 6 }}>
            Click a column in the dashboard to set the target
          </div>
        )}
        <div className="control-row">
          <OptionLabel label="Tile Type" help="Visual style of the tile. Async types simulate late-loading API data." />
          <select value={form.type} onChange={(e) => {
            const t = e.target.value;
            const heights = { metric: 2, chart: 4, text: 3, table: 5, 'pages-list': 8, 'async-metric': 2, 'async-chart': 3 };
            update('type', t);
            if (heights[t]) update('h', heights[t]);
          }}>
            <option value="generic">Generic</option>
            <option value="metric">Metric Card</option>
            <option value="chart">Chart</option>
            <option value="text">Text Block</option>
            <option value="table">Table</option>
            <option value="pages-list">Pages list (rows + ⋮ menu)</option>
            <option value="async-metric">Async Metric (loads in Xs)</option>
            <option value="async-chart">Async Chart (loads in Xs, grows)</option>
          </select>
        </div>

        {(form.type === 'async-metric' || form.type === 'async-chart') && (
          <div className="input-group">
            <InputGroupLabel label="Load delay (s)" help="Seconds before the tile 'loads' its content. Simulates API fetch time." />
            <input type="number" min={1} max={10} value={form.asyncDelay}
              onChange={(e) => update('asyncDelay', parseInt(e.target.value) || 2)} />
          </div>
        )}

        <div className="control-row">
          <OptionLabel label="Auto Position" help={HELP.autoPosition} />
          <label className="toggle">
            <input
              type="checkbox"
              checked={form.autoPosition}
              onChange={(e) => update('autoPosition', e.target.checked)}
            />
            <span className="slider" />
          </label>
        </div>

        {!form.autoPosition && (
          <div className="input-group">
            <InputGroupLabel label="Row (Y)" help={HELP.y} />
            <input
              type="number"
              min={0}
              value={form.y}
              onChange={(e) => update('y', e.target.value)}
            />
          </div>
        )}

        {isFlex && (
          <div className="input-group">
            <InputGroupLabel label="Width (cols 1–12)" help="How many of the 12 grid columns this widget spans. Use smaller values to place widgets side by side." />
            <input
              type="number"
              min={1}
              max={12}
              value={form.w}
              onChange={(e) => update('w', parseInt(e.target.value) || 6)}
            />
          </div>
        )}

        <div className="two-col">
          <div className="input-group">
            <InputGroupLabel label="Height (h)" help={HELP.h} />
            <input
              type="number"
              min={1}
              value={form.h}
              onChange={(e) => update('h', e.target.value)}
            />
          </div>
          <div className="input-group">
            <InputGroupLabel label="Min H" help={HELP.minH} />
            <input
              type="number"
              min={1}
              value={form.minH}
              onChange={(e) => update('minH', e.target.value)}
              placeholder="none"
            />
          </div>
        </div>

        <div className="input-group">
          <InputGroupLabel label="Max H" help={HELP.maxH} />
          <input
            type="number"
            min={1}
            value={form.maxH}
            onChange={(e) => update('maxH', e.target.value)}
            placeholder="none"
          />
        </div>

        <div className="control-row">
          <OptionLabel label="Locked" help={HELP.locked} />
          <label className="toggle">
            <input
              type="checkbox"
              checked={form.locked}
              onChange={(e) => update('locked', e.target.checked)}
            />
            <span className="slider" />
          </label>
        </div>

        <div className="control-row">
          <OptionLabel label="No Move" help={HELP.noMove} />
          <label className="toggle">
            <input
              type="checkbox"
              checked={form.noMove}
              onChange={(e) => update('noMove', e.target.checked)}
            />
            <span className="slider" />
          </label>
        </div>

        <div className="control-row">
          <OptionLabel label="No Resize" help={HELP.noResize} />
          <label className="toggle">
            <input
              type="checkbox"
              checked={form.noResize}
              onChange={(e) => update('noResize', e.target.checked)}
            />
            <span className="slider" />
          </label>
        </div>

        <div className="input-group">
          <InputGroupLabel label="ID (optional)" help={HELP.id} />
          <input
            type="text"
            value={form.id}
            onChange={(e) => update('id', e.target.value)}
            placeholder="auto-generated"
          />
        </div>

        <div className="input-group">
          <InputGroupLabel label="Content / Label" help={HELP.content} />
          <input
            type="text"
            value={form.content}
            onChange={(e) => update('content', e.target.value)}
            placeholder="Widget label"
          />
        </div>

        <button className="btn btn-primary" style={{ width: '100%', marginTop: 4 }} onClick={handleAdd}>
          Add Widget
        </button>
      </div>
    </div>
  );
}
