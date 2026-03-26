import { useState } from 'react';
import { HelpTip } from './HelpTip';

const HELP = {
  compact:
    'Re-layouts widgets to fill empty gaps. "Compact" may re-order items to fill every hole. "Compact (list)" keeps left-to-right order, leaving gaps when items don\'t fit.',
  removeAll:
    'Removes every widget from the grid. This cannot be undone unless you have saved the layout first.',
  toggleGrid:
    'Temporarily disables or re-enables all drag and resize interactions on the grid. Useful for previewing a layout without accidental edits.',
  save:
    'Serializes the current grid layout (all widget positions, sizes, and IDs) into JSON. You can copy this JSON and load it later to restore the exact layout.',
  load:
    'Restores a grid layout from JSON. Paste previously saved JSON into the text area below and click Load. Widgets are matched by ID -- missing ones are added, extra ones removed.',
  savedJson:
    'The JSON output from Save Layout. Click inside to select all. You can copy this and paste it in the load area later.',
  loadJson:
    'Paste a JSON array of widget definitions here. Each object can have x, y, w, h, id, and other widget properties. Then click "Load Layout" to apply.',
};

export default function ActionsPanel({ gridRef }) {
  const [collapsed, setCollapsed] = useState(false);
  const [savedJson, setSavedJson] = useState('');
  const [loadJson, setLoadJson] = useState('');
  const [isDisabled, setIsDisabled] = useState(false);

  const handleCompact = (layout) => {
    gridRef.current?.compact(layout);
  };

  const handleRemoveAll = () => {
    gridRef.current?.removeAll();
  };

  const handleSave = () => {
    const data = gridRef.current?.save();
    if (data) {
      setSavedJson(JSON.stringify(data, null, 2));
    }
  };

  const handleLoad = () => {
    try {
      const raw = JSON.parse(loadJson || savedJson);
      const data = Array.isArray(raw) ? raw : raw?.sections;
      if (Array.isArray(data)) {
        gridRef.current?.load(data);
      }
    } catch {
      alert('Invalid JSON');
    }
  };

  const handleToggleGrid = () => {
    if (isDisabled) {
      gridRef.current?.enableGrid();
    } else {
      gridRef.current?.disableGrid();
    }
    setIsDisabled(!isDisabled);
  };

  return (
    <div className="panel-section">
      <div className="panel-header" onClick={() => setCollapsed(!collapsed)}>
        <span>Actions</span>
        <span className={`chevron ${collapsed ? 'collapsed' : ''}`}>&#9660;</span>
      </div>
      <div className={`panel-body ${collapsed ? 'collapsed' : ''}`}>
        <div className="action-label">
          <span>Compact Layout</span>
          <HelpTip text={HELP.compact} />
        </div>
        <div className="btn-row">
          <button className="btn btn-sm" onClick={() => handleCompact('compact')}>
            Compact
          </button>
          <button className="btn btn-sm" onClick={() => handleCompact('list')}>
            Compact (list)
          </button>
        </div>

        <div className="btn-row">
          <span className="action-btn-with-help">
            <button className="btn btn-sm btn-danger" onClick={handleRemoveAll}>
              Remove All
            </button>
            <HelpTip text={HELP.removeAll} />
          </span>
          <span className="action-btn-with-help">
            <button className="btn btn-sm" onClick={handleToggleGrid}>
              {isDisabled ? 'Enable Grid' : 'Disable Grid'}
            </button>
            <HelpTip text={HELP.toggleGrid} />
          </span>
        </div>

        <div className="btn-row">
          <span className="action-btn-with-help">
            <button className="btn btn-sm btn-primary" onClick={handleSave}>
              Save Layout
            </button>
            <HelpTip text={HELP.save} />
          </span>
          <span className="action-btn-with-help">
            <button className="btn btn-sm btn-primary" onClick={handleLoad}>
              Load Layout
            </button>
            <HelpTip text={HELP.load} />
          </span>
        </div>

        {savedJson && (
          <>
            <div className="action-label">
              <span>Saved JSON</span>
              <HelpTip text={HELP.savedJson} />
            </div>
            <textarea
              className="json-area"
              value={savedJson}
              readOnly
              onClick={(e) => e.target.select()}
            />
          </>
        )}

        <div className="action-label">
          <span>Load JSON</span>
          <HelpTip text={HELP.loadJson} />
        </div>
        <textarea
          className="json-area"
          value={loadJson}
          onChange={(e) => setLoadJson(e.target.value)}
          placeholder="Paste JSON here to load a layout..."
          style={{ minHeight: 60 }}
        />
      </div>
    </div>
  );
}
