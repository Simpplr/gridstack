import { useState } from 'react';
import { OptionLabel } from './HelpTip';
import './GridOptionsPanel.css';

function Toggle({ checked, onChange }) {
  return (
    <label className="toggle">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="slider" />
    </label>
  );
}

const HELP = {
  column:
    'Number of columns for the grid layout (1-12). Widgets are sized relative to this value. Changing columns re-flows all existing widgets.',
  cellHeight:
    'Height of a single grid row. Accepts a number (px), "auto" (square cells matching column width), or a CSS string like "5rem". Set to 0 to manage row height via your own CSS.',
  margin:
    'Gap in pixels between grid items on all four sides. Affects spacing between widgets and the grid edge.',
  maxRow:
    'Maximum number of rows the grid can grow to. Set to 0 for unlimited rows. Widgets that would exceed this limit cannot be added or resized past it.',
  minRow:
    'Minimum number of rows the grid will always display, even when empty. Useful to prevent the grid from collapsing when all widgets are removed.',
  alwaysShowResizeHandle:
    'Controls when resize handles are visible. "mobile" shows them always on touch devices and on hover for desktop. "always show" makes them permanently visible. "on hover only" hides them until you hover a widget.',
  float:
    'When enabled, widgets can float freely and occupy any y-position without being packed upward. When disabled (default), widgets always gravitate to the top.',
  animate:
    'Enables smooth CSS transitions when widgets move or resize. Disable for instant repositioning.',
  staticGrid:
    'Makes the entire grid static -- widgets cannot be moved or resized by the user. The grid becomes purely a display layout. API calls like update() still work.',
  disableDrag:
    'Prevents users from dragging any widget to a new position. Widgets can still be resized unless that is also disabled.',
  disableResize:
    'Prevents users from resizing any widget vertically. Widgets always span the full column width.',
  removable:
    'When enabled, widgets can be removed by dragging them completely outside the grid boundary.',
  rtl:
    'Switches the grid to right-to-left layout direction. Widget x-positions are mirrored so x=0 becomes the right edge.',
  sizeToContent:
    'When enabled, widget heights auto-adjust to fit their content instead of using the fixed h value. The height is still row-based (rounded up to the nearest row).',
  collapseEmpty:
    'When enabled, empty columns in sections collapse to a thin strip and fully-empty sections hide their column area, eliminating blank spaces on the dashboard.',
};

const GLOBAL_ONLY_KEYS = new Set(['column', 'rtl', 'animate', 'alwaysShowResizeHandle']);

const SECTION_OPTION_KEYS = [
  'cellHeight', 'margin', 'float', 'maxRow', 'minRow',
  'staticGrid', 'disableDrag', 'disableResize', 'removable',
  'sizeToContent', 'collapseEmpty',
];

const GROUPS = [
  { id: 'layout',      label: 'Layout',      keys: ['column', 'cellHeight', 'margin', 'minRow', 'maxRow'] },
  { id: 'behavior',    label: 'Behavior',    keys: ['float', 'animate', 'sizeToContent'] },
  { id: 'interaction', label: 'Interaction', keys: ['staticGrid', 'disableDrag', 'disableResize', 'removable'] },
  { id: 'display',     label: 'Display',     keys: ['rtl', 'alwaysShowResizeHandle', 'collapseEmpty'] },
];

function getConflicts(options, filteredOut = new Set()) {
  const conflicts = [];

  if (options.staticGrid) {
    if ((options.disableDrag || options.disableResize) &&
        !filteredOut.has('staticGrid') && (!filteredOut.has('disableDrag') || !filteredOut.has('disableResize'))) {
      conflicts.push({
        id: 'static-disable-redundant',
        message: 'disableDrag and disableResize have no additional effect — staticGrid already prevents interaction',
        level: 'warning',
        keys: ['staticGrid', 'disableDrag', 'disableResize'],
      });
    }
    if (options.removable && !filteredOut.has('staticGrid') && !filteredOut.has('removable')) {
      conflicts.push({
        id: 'static-removable',
        message: 'removable has no effect when staticGrid is enabled — drag is disabled',
        level: 'warning',
        keys: ['staticGrid', 'removable'],
      });
    }
  }

  if (!options.staticGrid && options.disableDrag && options.removable &&
      !filteredOut.has('disableDrag') && !filteredOut.has('removable')) {
    conflicts.push({
      id: 'drag-removable',
      message: 'removable requires drag to be enabled — currently has no effect',
      level: 'warning',
      keys: ['disableDrag', 'removable'],
    });
  }

  if (options.float && !filteredOut.has('float')) {
    conflicts.push({
      id: 'float-compact',
      message: 'Compact has no effect when float is enabled — widgets stay at their placed position',
      level: 'info',
      keys: ['float'],
    });
  }

  if (options.sizeToContent && !filteredOut.has('sizeToContent')) {
    conflicts.push({
      id: 'size-to-content-cellheight',
      message: 'cellHeight becomes the row unit only — widget display heights are driven by content',
      level: 'info',
      keys: ['sizeToContent', 'cellHeight'],
    });
  }

  return conflicts;
}

function OptionGroup({ label, children }) {
  return (
    <div className="option-group">
      <div className="option-group-header">{label}</div>
      {children}
    </div>
  );
}

function ConflictBanner({ conflict }) {
  return (
    <div className={`option-conflict option-conflict-${conflict.level}`}>
      <span className="option-conflict-icon">
        {conflict.level === 'warning' ? '⚠' : 'ℹ'}
      </span>
      <span>{conflict.message}</span>
    </div>
  );
}

export function GridOptionControls({ options, onChange, overrideMode, overrides, onReset, sectionOnly }) {
  const update = (key, value) => onChange(key, value);

  const filteredOut = sectionOnly ? GLOBAL_ONLY_KEYS : new Set();

  const isOverridden = (key) => overrideMode && overrides && overrides[key] !== undefined;

  const resetBtn = (key) =>
    overrideMode && isOverridden(key) ? (
      <button
        className="option-reset-btn"
        title="Reset to default"
        onClick={() => onReset?.(key)}
      >
        &#x21A9;
      </button>
    ) : null;

  const wrapClass = (key) =>
    `control-row${isOverridden(key) ? ' option-overridden' : ''}`;

  const visibleConflicts = getConflicts(options, filteredOut);

  const conflictsForGroup = (groupKeys) =>
    visibleConflicts.filter((c) => c.keys.some((k) => groupKeys.includes(k)));

  const renderControl = (key) => {
    if (filteredOut.has(key)) return null;

    switch (key) {
      case 'column':
        return (
          <div key={key} className={wrapClass(key)}>
            <OptionLabel label="Columns" help={HELP.column} />
            <input
              type="number"
              min={1}
              max={12}
              value={options.column}
              onChange={(e) => update('column', parseInt(e.target.value) || 12)}
            />
            {resetBtn(key)}
          </div>
        );

      case 'cellHeight':
        return (
          <div key={key} className={wrapClass(key)}>
            <OptionLabel label="Cell Height" help={HELP.cellHeight} />
            <input
              type="text"
              value={options.cellHeight}
              onChange={(e) => {
                const v = e.target.value;
                update('cellHeight', isNaN(v) || v === '' ? v : parseInt(v));
              }}
              placeholder="80, auto, 5rem"
            />
            {resetBtn(key)}
          </div>
        );

      case 'margin':
        return (
          <div key={key} className={wrapClass(key)}>
            <OptionLabel label="Margin (px)" help={HELP.margin} />
            <input
              type="number"
              min={0}
              max={50}
              value={options.margin}
              onChange={(e) => update('margin', parseInt(e.target.value) || 0)}
            />
            {resetBtn(key)}
          </div>
        );

      case 'maxRow':
        return (
          <div key={key} className={wrapClass(key)}>
            <OptionLabel label="Max Row" help={HELP.maxRow} />
            <input
              type="number"
              min={0}
              max={100}
              value={options.maxRow}
              onChange={(e) => update('maxRow', parseInt(e.target.value) || 0)}
            />
            {resetBtn(key)}
          </div>
        );

      case 'minRow':
        return (
          <div key={key} className={wrapClass(key)}>
            <OptionLabel label="Min Row" help={HELP.minRow} />
            <input
              type="number"
              min={0}
              max={100}
              value={options.minRow}
              onChange={(e) => update('minRow', parseInt(e.target.value) || 0)}
            />
            {resetBtn(key)}
          </div>
        );

      case 'alwaysShowResizeHandle':
        return (
          <div key={key} className={wrapClass(key)}>
            <OptionLabel label="Resize Handles" help={HELP.alwaysShowResizeHandle} />
            <select
              value={options.alwaysShowResizeHandle?.toString() || 'mobile'}
              onChange={(e) => {
                const v = e.target.value;
                update('alwaysShowResizeHandle', v === 'true' ? true : v === 'false' ? false : 'mobile');
              }}
            >
              <option value="mobile">mobile (default)</option>
              <option value="true">always show</option>
              <option value="false">on hover only</option>
            </select>
            {resetBtn(key)}
          </div>
        );

      case 'float':
        return (
          <div key={key} className={wrapClass(key)}>
            <OptionLabel label="Float" help={HELP.float} />
            <Toggle checked={!!options.float} onChange={(v) => update('float', v)} />
            {resetBtn(key)}
          </div>
        );

      case 'animate':
        return (
          <div key={key} className={wrapClass(key)}>
            <OptionLabel label="Animate" help={HELP.animate} />
            <Toggle checked={!!options.animate} onChange={(v) => update('animate', v)} />
            {resetBtn(key)}
          </div>
        );

      case 'staticGrid':
        return (
          <div key={key} className={wrapClass(key)}>
            <OptionLabel label="Static Grid" help={HELP.staticGrid} />
            <Toggle checked={!!options.staticGrid} onChange={(v) => update('staticGrid', v)} />
            {resetBtn(key)}
          </div>
        );

      case 'disableDrag':
        return (
          <div key={key} className={wrapClass(key)}>
            <OptionLabel label="Disable Drag" help={HELP.disableDrag} />
            <Toggle checked={!!options.disableDrag} onChange={(v) => update('disableDrag', v)} />
            {resetBtn(key)}
          </div>
        );

      case 'disableResize':
        return (
          <div key={key} className={wrapClass(key)}>
            <OptionLabel label="Disable Resize" help={HELP.disableResize} />
            <Toggle checked={!!options.disableResize} onChange={(v) => update('disableResize', v)} />
            {resetBtn(key)}
          </div>
        );

      case 'removable':
        return (
          <div key={key} className={wrapClass(key)}>
            <OptionLabel label="Removable" help={HELP.removable} />
            <Toggle checked={!!options.removable} onChange={(v) => update('removable', v)} />
            {resetBtn(key)}
          </div>
        );

      case 'rtl':
        return (
          <div key={key} className={wrapClass(key)}>
            <OptionLabel label="RTL" help={HELP.rtl} />
            <Toggle checked={!!options.rtl} onChange={(v) => update('rtl', v)} />
            {resetBtn(key)}
          </div>
        );

      case 'sizeToContent':
        return (
          <div key={key} className={wrapClass(key)}>
            <OptionLabel label="Size to Content" help={HELP.sizeToContent} />
            <Toggle checked={!!options.sizeToContent} onChange={(v) => update('sizeToContent', v)} />
            {resetBtn(key)}
          </div>
        );

      case 'collapseEmpty':
        return (
          <div key={key} className={wrapClass(key)}>
            <OptionLabel label="Collapse Empty" help={HELP.collapseEmpty} />
            <Toggle checked={!!options.collapseEmpty} onChange={(v) => update('collapseEmpty', v)} />
            {resetBtn(key)}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <>
      {GROUPS.map((group) => {
        const visibleControls = group.keys
          .map(renderControl)
          .filter(Boolean);

        if (visibleControls.length === 0) return null;

        const groupConflicts = conflictsForGroup(group.keys);
        const seenConflictIds = new Set();

        return (
          <OptionGroup key={group.id} label={group.label}>
            {visibleControls}
            {groupConflicts
              .filter((c) => {
                if (seenConflictIds.has(c.id)) return false;
                seenConflictIds.add(c.id);
                return true;
              })
              .map((c) => (
                <ConflictBanner key={c.id} conflict={c} />
              ))}
          </OptionGroup>
        );
      })}
    </>
  );
}

export { SECTION_OPTION_KEYS };

export default function GridOptionsPanel({ options, onChange }) {
  const [collapsed, setCollapsed] = useState(false);

  const handleChange = (key, value) => {
    onChange({ ...options, [key]: value });
  };

  return (
    <div className="panel-section">
      <div className="panel-header" onClick={() => setCollapsed(!collapsed)}>
        <span>Default Options</span>
        <span className={`chevron ${collapsed ? 'collapsed' : ''}`}>&#9660;</span>
      </div>
      <div className={`panel-body ${collapsed ? 'collapsed' : ''}`}>
        <GridOptionControls options={options} onChange={handleChange} />
      </div>
    </div>
  );
}
