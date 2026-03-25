import { useState, useEffect } from 'react';
import { OptionLabel, InputGroupLabel } from './HelpTip';

const HELP = {
  x: 'Column position (0-based from the left). Changing this moves the widget horizontally in the grid.',
  y: 'Row position (0-based from the top). Changing this moves the widget vertically in the grid.',
  w: 'Width in columns. Increasing makes the widget wider; decreasing makes it narrower.',
  h: 'Height in rows. Increasing makes the widget taller; decreasing makes it shorter.',
  minW: 'Minimum width (in columns) the user can resize this widget to. Leave at 0 to remove the constraint.',
  minH: 'Minimum height (in rows) the user can resize this widget to. Leave at 0 to remove the constraint.',
  maxW: 'Maximum width (in columns) the user can resize this widget to. Leave at 0 to remove the constraint.',
  maxH: 'Maximum height (in rows) the user can resize this widget to. Leave at 0 to remove the constraint.',
  locked:
    'When locked, this widget cannot be pushed or moved by other widgets during drag/resize operations. It stays fixed in its current position.',
  noMove:
    'Prevents the user from dragging this widget. Other widgets can still push it around unless it is also locked.',
  noResize:
    'Prevents the user from resizing this widget. It remains at its current dimensions.',
};

export default function SelectedWidgetPanel({ widgetId, gridRef, onDeselect }) {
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
              <InputGroupLabel label="X" help={HELP.x} />
              <input
                type="number"
                min={0}
                value={node.x ?? ''}
                onChange={(e) => handleUpdate('x', parseInt(e.target.value))}
              />
            </div>
            <div className="input-group">
              <InputGroupLabel label="Y" help={HELP.y} />
              <input
                type="number"
                min={0}
                value={node.y ?? ''}
                onChange={(e) => handleUpdate('y', parseInt(e.target.value))}
              />
            </div>
          </div>

          <div className="two-col">
            <div className="input-group">
              <InputGroupLabel label="Width" help={HELP.w} />
              <input
                type="number"
                min={1}
                max={12}
                value={node.w ?? ''}
                onChange={(e) => handleUpdate('w', parseInt(e.target.value))}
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
              <InputGroupLabel label="Min W" help={HELP.minW} />
              <input
                type="number"
                min={0}
                value={node.minW ?? ''}
                onChange={(e) => handleUpdate('minW', parseInt(e.target.value) || undefined)}
              />
            </div>
            <div className="input-group">
              <InputGroupLabel label="Min H" help={HELP.minH} />
              <input
                type="number"
                min={0}
                value={node.minH ?? ''}
                onChange={(e) => handleUpdate('minH', parseInt(e.target.value) || undefined)}
              />
            </div>
          </div>

          <div className="two-col">
            <div className="input-group">
              <InputGroupLabel label="Max W" help={HELP.maxW} />
              <input
                type="number"
                min={0}
                value={node.maxW ?? ''}
                onChange={(e) => handleUpdate('maxW', parseInt(e.target.value) || undefined)}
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
        </div>
      </div>
    </div>
  );
}
