import { useState } from 'react';
import { OptionLabel } from './HelpTip';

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

  return (
    <>
      {!filteredOut.has('column') && (
        <div className={wrapClass('column')}>
          <OptionLabel label="Columns" help={HELP.column} />
          <input
            type="number"
            min={1}
            max={12}
            value={options.column}
            onChange={(e) => update('column', parseInt(e.target.value) || 12)}
          />
          {resetBtn('column')}
        </div>
      )}

      {!filteredOut.has('cellHeight') && (
        <div className={wrapClass('cellHeight')}>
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
          {resetBtn('cellHeight')}
        </div>
      )}

      {!filteredOut.has('margin') && (
        <div className={wrapClass('margin')}>
          <OptionLabel label="Margin (px)" help={HELP.margin} />
          <input
            type="number"
            min={0}
            max={50}
            value={options.margin}
            onChange={(e) => update('margin', parseInt(e.target.value) || 0)}
          />
          {resetBtn('margin')}
        </div>
      )}

      {!filteredOut.has('maxRow') && (
        <div className={wrapClass('maxRow')}>
          <OptionLabel label="Max Row" help={HELP.maxRow} />
          <input
            type="number"
            min={0}
            max={100}
            value={options.maxRow}
            onChange={(e) => update('maxRow', parseInt(e.target.value) || 0)}
          />
          {resetBtn('maxRow')}
        </div>
      )}

      {!filteredOut.has('minRow') && (
        <div className={wrapClass('minRow')}>
          <OptionLabel label="Min Row" help={HELP.minRow} />
          <input
            type="number"
            min={0}
            max={100}
            value={options.minRow}
            onChange={(e) => update('minRow', parseInt(e.target.value) || 0)}
          />
          {resetBtn('minRow')}
        </div>
      )}

      {!filteredOut.has('alwaysShowResizeHandle') && (
        <div className={wrapClass('alwaysShowResizeHandle')}>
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
          {resetBtn('alwaysShowResizeHandle')}
        </div>
      )}

      {!filteredOut.has('float') && (
        <div className={wrapClass('float')}>
          <OptionLabel label="Float" help={HELP.float} />
          <Toggle checked={!!options.float} onChange={(v) => update('float', v)} />
          {resetBtn('float')}
        </div>
      )}

      {!filteredOut.has('animate') && (
        <div className={wrapClass('animate')}>
          <OptionLabel label="Animate" help={HELP.animate} />
          <Toggle checked={!!options.animate} onChange={(v) => update('animate', v)} />
          {resetBtn('animate')}
        </div>
      )}

      {!filteredOut.has('staticGrid') && (
        <div className={wrapClass('staticGrid')}>
          <OptionLabel label="Static Grid" help={HELP.staticGrid} />
          <Toggle checked={!!options.staticGrid} onChange={(v) => update('staticGrid', v)} />
          {resetBtn('staticGrid')}
        </div>
      )}

      {!filteredOut.has('disableDrag') && (
        <div className={wrapClass('disableDrag')}>
          <OptionLabel label="Disable Drag" help={HELP.disableDrag} />
          <Toggle checked={!!options.disableDrag} onChange={(v) => update('disableDrag', v)} />
          {resetBtn('disableDrag')}
        </div>
      )}

      {!filteredOut.has('disableResize') && (
        <div className={wrapClass('disableResize')}>
          <OptionLabel label="Disable Resize" help={HELP.disableResize} />
          <Toggle checked={!!options.disableResize} onChange={(v) => update('disableResize', v)} />
          {resetBtn('disableResize')}
        </div>
      )}

      {!filteredOut.has('removable') && (
        <div className={wrapClass('removable')}>
          <OptionLabel label="Removable" help={HELP.removable} />
          <Toggle checked={!!options.removable} onChange={(v) => update('removable', v)} />
          {resetBtn('removable')}
        </div>
      )}

      {!filteredOut.has('rtl') && (
        <div className={wrapClass('rtl')}>
          <OptionLabel label="RTL" help={HELP.rtl} />
          <Toggle checked={!!options.rtl} onChange={(v) => update('rtl', v)} />
          {resetBtn('rtl')}
        </div>
      )}

      {!filteredOut.has('sizeToContent') && (
        <div className={wrapClass('sizeToContent')}>
          <OptionLabel label="Size to Content" help={HELP.sizeToContent} />
          <Toggle checked={!!options.sizeToContent} onChange={(v) => update('sizeToContent', v)} />
          {resetBtn('sizeToContent')}
        </div>
      )}

      {!filteredOut.has('collapseEmpty') && (
        <div className={wrapClass('collapseEmpty')}>
          <OptionLabel label="Collapse Empty" help={HELP.collapseEmpty} />
          <Toggle checked={!!options.collapseEmpty} onChange={(v) => update('collapseEmpty', v)} />
          {resetBtn('collapseEmpty')}
        </div>
      )}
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
