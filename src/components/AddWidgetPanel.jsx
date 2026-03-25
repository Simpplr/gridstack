import { useState } from 'react';
import { OptionLabel, InputGroupLabel } from './HelpTip';

const HELP = {
  autoPosition:
    'When enabled, the widget is placed in the first available empty space automatically, ignoring any x/y values you set.',
  x: 'Column position (0-based from the left). The widget\'s left edge starts at this column index.',
  y: 'Row position (0-based from the top). The widget\'s top edge starts at this row index.',
  w: 'Width of the widget in columns. For a 12-column grid, w=6 means the widget spans half the grid.',
  h: 'Height of the widget in rows. Combined with cellHeight, this determines the pixel height.',
  minW:
    'Minimum width (in columns) the widget can be resized to. Prevents the user from making it narrower than this.',
  minH:
    'Minimum height (in rows) the widget can be resized to. Prevents the user from making it shorter than this.',
  maxW:
    'Maximum width (in columns) the widget can be resized to. Prevents the user from making it wider than this.',
  maxH:
    'Maximum height (in rows) the widget can be resized to. Prevents the user from making it taller than this.',
  locked:
    'When locked, this widget cannot be pushed or moved by other widgets during drag or resize operations. It stays fixed in place.',
  noMove:
    'Prevents the user from dragging this specific widget. Other widgets can still push it unless it is also locked.',
  noResize:
    'Prevents the user from resizing this specific widget. It stays at its current w/h dimensions.',
  id: 'A unique identifier for this widget (stored as gs-id attribute). Used for save/load and programmatic access. Auto-generated if left empty.',
  content:
    'The display label shown inside the widget. This is the visible text content rendered in the widget body.',
};

const DEFAULT_WIDGET = {
  x: '',
  y: '',
  w: 2,
  h: 2,
  minW: '',
  minH: '',
  maxW: '',
  maxH: '',
  locked: false,
  noMove: false,
  noResize: false,
  autoPosition: true,
  id: '',
  content: '',
};

export default function AddWidgetPanel({ onAdd }) {
  const [collapsed, setCollapsed] = useState(false);
  const [form, setForm] = useState({ ...DEFAULT_WIDGET });

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleAdd = () => {
    const widget = {};

    if (!form.autoPosition) {
      if (form.x !== '') widget.x = parseInt(form.x);
      if (form.y !== '') widget.y = parseInt(form.y);
    } else {
      widget.autoPosition = true;
    }

    widget.w = parseInt(form.w) || 2;
    widget.h = parseInt(form.h) || 2;

    if (form.minW !== '') widget.minW = parseInt(form.minW);
    if (form.minH !== '') widget.minH = parseInt(form.minH);
    if (form.maxW !== '') widget.maxW = parseInt(form.maxW);
    if (form.maxH !== '') widget.maxH = parseInt(form.maxH);

    if (form.locked) widget.locked = true;
    if (form.noMove) widget.noMove = true;
    if (form.noResize) widget.noResize = true;

    if (form.id) widget.id = form.id;
    widget.content = form.content || `Widget ${Date.now().toString(36)}`;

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
          <div className="two-col">
            <div className="input-group">
              <InputGroupLabel label="X" help={HELP.x} />
              <input
                type="number"
                min={0}
                value={form.x}
                onChange={(e) => update('x', e.target.value)}
              />
            </div>
            <div className="input-group">
              <InputGroupLabel label="Y" help={HELP.y} />
              <input
                type="number"
                min={0}
                value={form.y}
                onChange={(e) => update('y', e.target.value)}
              />
            </div>
          </div>
        )}

        <div className="two-col">
          <div className="input-group">
            <InputGroupLabel label="Width (w)" help={HELP.w} />
            <input
              type="number"
              min={1}
              max={12}
              value={form.w}
              onChange={(e) => update('w', e.target.value)}
            />
          </div>
          <div className="input-group">
            <InputGroupLabel label="Height (h)" help={HELP.h} />
            <input
              type="number"
              min={1}
              value={form.h}
              onChange={(e) => update('h', e.target.value)}
            />
          </div>
        </div>

        <div className="two-col">
          <div className="input-group">
            <InputGroupLabel label="Min W" help={HELP.minW} />
            <input
              type="number"
              min={1}
              value={form.minW}
              onChange={(e) => update('minW', e.target.value)}
              placeholder="none"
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

        <div className="two-col">
          <div className="input-group">
            <InputGroupLabel label="Max W" help={HELP.maxW} />
            <input
              type="number"
              min={1}
              value={form.maxW}
              onChange={(e) => update('maxW', e.target.value)}
              placeholder="none"
            />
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
