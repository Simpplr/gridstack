import { useState, useEffect } from 'react';
import { OptionLabel, InputGroupLabel } from './HelpTip';

const HELP = {
  y: 'Row position (0-based from the top). Changing this moves the widget vertically in the column.',
  h: 'Height in rows. Increasing makes the widget taller; decreasing makes it shorter.',
  minH: 'Minimum height (in rows) the user can resize this widget to. Leave at 0 to remove the constraint.',
  maxH: 'Maximum height (in rows) the user can resize this widget to. Leave at 0 to remove the constraint.',
  locked:
    'When locked, this widget cannot be pushed or moved by other widgets during drag/resize operations. It stays fixed in its current position.',
  noMove:
    'Prevents the user from dragging this widget. Other widgets can still push it around unless it is also locked.',
  noResize:
    'Prevents the user from resizing this widget vertically. It remains at its current height.',
};

export default function SelectedWidgetPanel({ widgetId, gridRef, onDeselect, onDelete }) {
  const [node, setNode] = useState(null);

  useEffect(() => {
    if (!widgetId || !gridRef.current) {
      setNode(null);
      return;
    }
    const nodes = gridRef.current.getWidgetNodes();
    const found = nodes.find((n) => n.id === widgetId);
    setNode(found ? { ...found } : null);
  }, [widgetId, gridRef]);

  const handleUpdate = (key, value) => {
    if (!gridRef.current || !widgetId) return;
    const opts = { [key]: value };
    gridRef.current.updateWidget(widgetId, opts);

    const nodes = gridRef.current.getWidgetNodes();
    const found = nodes.find((n) => n.id === widgetId);
    if (found) setNode({ ...found });
  };

  if (!node) return null;

  return (
    <div className="panel-section">
      <div className="panel-header">
        <span>Selected Widget</span>
        <button className="btn btn-sm" onClick={onDeselect} style={{ padding: '2px 6px' }}>
          &times;
        </button>
      </div>
      <div className="panel-body">
        <div className="selected-widget-panel">
          <h4>Editing: {node.id || 'unknown'}</h4>

          <div className="two-col">
            <div className="input-group">
              <InputGroupLabel label="Row (Y)" help={HELP.y} />
              <input
                type="number"
                min={0}
                value={node.y ?? ''}
                onChange={(e) => handleUpdate('y', parseInt(e.target.value))}
              />
            </div>
            <div className="input-group">
              <InputGroupLabel label="Height" help={HELP.h} />
              <input
                type="number"
                min={1}
                value={node.h ?? ''}
                onChange={(e) => handleUpdate('h', parseInt(e.target.value))}
              />
            </div>
          </div>

          <div className="two-col">
            <div className="input-group">
              <InputGroupLabel label="Min H" help={HELP.minH} />
              <input
                type="number"
                min={0}
                value={node.minH ?? ''}
                onChange={(e) => handleUpdate('minH', parseInt(e.target.value) || undefined)}
              />
            </div>
            <div className="input-group">
              <InputGroupLabel label="Max H" help={HELP.maxH} />
              <input
                type="number"
                min={0}
                value={node.maxH ?? ''}
                onChange={(e) => handleUpdate('maxH', parseInt(e.target.value) || undefined)}
              />
            </div>
          </div>

          <div className="control-row">
            <OptionLabel label="Locked" help={HELP.locked} />
            <label className="toggle">
              <input
                type="checkbox"
                checked={!!node.locked}
                onChange={(e) => handleUpdate('locked', e.target.checked)}
              />
              <span className="slider" />
            </label>
          </div>

          <div className="control-row">
            <OptionLabel label="No Move" help={HELP.noMove} />
            <label className="toggle">
              <input
                type="checkbox"
                checked={!!node.noMove}
                onChange={(e) => handleUpdate('noMove', e.target.checked)}
              />
              <span className="slider" />
            </label>
          </div>

          <div className="control-row">
            <OptionLabel label="No Resize" help={HELP.noResize} />
            <label className="toggle">
              <input
                type="checkbox"
                checked={!!node.noResize}
                onChange={(e) => handleUpdate('noResize', e.target.checked)}
              />
              <span className="slider" />
            </label>
          </div>

          <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: 8 }}>
              Visibility Simulation
            </div>

            <div className="control-row">
              <OptionLabel
                label="Excluded (RBAC)"
                help="Simulates this tile being excluded for this user due to audience/role targeting. In Preview: tile is hidden, space preserved. Toggle column height strategy to see whitespace options."
              />
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={!!node.excluded}
                  onChange={(e) => handleUpdate('excluded', e.target.checked || undefined)}
                />
                <span className="slider" />
              </label>
            </div>

            <div className="control-row">
              <OptionLabel
                label="No Data"
                help="Simulates this tile having no data to display. In Preview: applies the No-Data Strategy from the Whitespace panel (Reflow / Preserve Gap / Collapse)."
              />
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={!!node.noData}
                  onChange={(e) => handleUpdate('noData', e.target.checked || undefined)}
                />
                <span className="slider" />
              </label>
            </div>
          </div>

          <button
            className="btn btn-danger"
            style={{ width: '100%', marginTop: 8 }}
            onClick={() => onDelete?.(widgetId)}
          >
            Delete Widget
          </button>
        </div>
      </div>
    </div>
  );
}
