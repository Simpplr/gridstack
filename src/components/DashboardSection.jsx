import { useEffect, useRef, useState, useImperativeHandle, forwardRef } from 'react';
import { GridStack } from 'gridstack';
import { GridOptionControls } from './GridOptionsPanel';
import 'gridstack/dist/gridstack.min.css';

let widgetCounter = 10;

export function getNextWidgetId() {
  return `w-${widgetCounter++}`;
}

function renderWidgetHTML(w) {
  const id = w.id || getNextWidgetId();
  const origH = w.h ?? 1;
  const origY = w.y ?? '?';
  return `<button class="widget-remove" title="Remove widget">&times;</button>
    <div class="widget-inner" data-widget-id="${id}" data-orig-h="${origH}" data-orig-y="${origY}">
    <div class="widget-title">${w.content || id}</div>
    <div class="widget-info">
      <span class="widget-info-id">id: ${id}</span>
      <span class="widget-info-orig">row: ${origY}, h: ${origH}</span>
      <span class="widget-info-live">row: ${origY}, h: ${origH}</span>
    </div>
  </div>`;
}

function updateWidgetInfo(el, node) {
  if (!node) return;
  const liveEl = el.querySelector('.widget-info-live');
  if (liveEl) liveEl.textContent = `row: ${node.y}, h: ${node.h}`;
  const inner = el.querySelector('.widget-inner');
  if (!inner) return;
  const changed =
    String(node.h) !== inner.dataset.origH ||
    String(node.y) !== inner.dataset.origY;
  const liveSpan = el.querySelector('.widget-info-live');
  if (liveSpan) liveSpan.classList.toggle('widget-info-changed', changed);
}

function applyMarginCSS(grid, margin) {
  const val = typeof margin === 'number' ? `${margin}px` : margin;
  const style = grid.el.style;
  style.setProperty('--gs-item-margin-top', val);
  style.setProperty('--gs-item-margin-right', val);
  style.setProperty('--gs-item-margin-bottom', val);
  style.setProperty('--gs-item-margin-left', val);
  // #region agent log
  fetch('http://127.0.0.1:7594/ingest/7bf8ff2b-c413-4255-b7f4-3989d1d6f455',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'d8677d'},body:JSON.stringify({sessionId:'d8677d',location:'DashboardSection.jsx:applyMarginCSS',message:'applyMarginCSS called',data:{margin,val,elTag:grid.el?.tagName,elClass:grid.el?.className,styleAfter:grid.el?.style?.cssText?.substring(0,200)},timestamp:Date.now(),hypothesisId:'H1'})}).catch(()=>{});
  // #endregion
}

function buildGridOpts(gridOptions) {
  return {
    column: gridOptions?.column || 12,
    cellHeight: gridOptions?.cellHeight || 80,
    margin: gridOptions?.margin || 10,
    float: gridOptions?.float || false,
    animate: gridOptions?.animate !== false,
    staticGrid: gridOptions?.staticGrid || false,
    disableDrag: gridOptions?.disableDrag || false,
    disableResize: gridOptions?.disableResize || false,
    acceptWidgets: true,
    alwaysShowResizeHandle: gridOptions?.alwaysShowResizeHandle || 'mobile',
    resizable: { handles: 's' },
    maxRow: gridOptions?.maxRow || 0,
    minRow: gridOptions?.minRow || 0,
  };
}

const DashboardSection = forwardRef(function DashboardSection(
  {
    section,
    gridOptions,
    globalDefaults,
    sectionOverrides,
    onUpdateSectionOptions,
    onEvent,
    onSelectWidget,
    onActivateColumn,
    activeColumn,
    selectedWidgetId,
    onRemove,
    onMoveUp,
    onMoveDown,
    isFirst,
    isLast,
    mode,
  },
  ref
) {
  const colRefs = useRef([]);
  const gridRefs = useRef([]);
  const [colWidgetCounts, setColWidgetCounts] = useState(
    () => section.columns.map((col) => col.initialWidgets?.length || 0)
  );
  const [showSettings, setShowSettings] = useState(false);

  useImperativeHandle(ref, () => ({
    addWidgetToColumn: (colIndex, opts) => {
      const grid = gridRefs.current[colIndex];
      if (!grid) return;
      const id = opts.id || getNextWidgetId();
      grid.addWidget({ ...opts, id, w: 12, x: 0, content: opts.content || id });
    },
    getColumnGrids: () => gridRefs.current.filter(Boolean),
    getAllNodes: () => {
      const nodes = [];
      gridRefs.current.forEach((g) => {
        if (g) nodes.push(...(g.engine?.nodes || []));
      });
      return nodes;
    },
    save: () =>
      section.columns.map((col, i) => ({
        width: col.width,
        widgets: gridRefs.current[i] ? gridRefs.current[i].save(false) : [],
      })),
    load: (columnData) => {
      columnData.forEach((cd, i) => {
        const g = gridRefs.current[i];
        if (g && cd.widgets) {
          const normalized = cd.widgets.map((w) => ({ ...w, w: 12, x: 0 }));
          g.load(normalized);
        }
      });
    },
    compact: (layout) => {
      gridRefs.current.forEach((g) => g?.compact(layout));
    },
    removeAllWidgets: () => {
      gridRefs.current.forEach((g) => g?.removeAll());
      setColWidgetCounts(section.columns.map(() => 0));
    },
    enable: () => {
      gridRefs.current.forEach((g) => g?.enable());
    },
    disable: () => {
      gridRefs.current.forEach((g) => g?.disable());
    },
    updateWidget: (widgetId, opts) => {
      for (const g of gridRefs.current) {
        if (!g) continue;
        const items = g.getGridItems();
        const el = items.find((item) => item.gridstackNode?.id === widgetId);
        if (el) {
          g.update(el, opts);
          updateWidgetInfo(el, el.gridstackNode);
          return true;
        }
      }
      return false;
    },
    removeWidget: (widgetId) => {
      for (const g of gridRefs.current) {
        if (!g) continue;
        const items = g.getGridItems();
        const el = items.find((item) => item.gridstackNode?.id === widgetId);
        if (el) {
          g.removeWidget(el);
          return true;
        }
      }
      return false;
    },
  }));

  useEffect(() => {
    GridStack.renderCB = (el, w) => {
      el.innerHTML = renderWidgetHTML(w);
    };

    const cleanups = [];

    section.columns.forEach((col, colIndex) => {
      const wrapper = colRefs.current[colIndex];
      if (!wrapper) return;
      const gridEl = wrapper.querySelector('.grid-stack');
      if (!gridEl) return;

      const grid = GridStack.init(buildGridOpts(gridOptions), gridEl);
      gridRefs.current[colIndex] = grid;
      // #region agent log
      fetch('http://127.0.0.1:7594/ingest/7bf8ff2b-c413-4255-b7f4-3989d1d6f455',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'d8677d'},body:JSON.stringify({sessionId:'d8677d',location:'DashboardSection.jsx:init',message:'after GridStack.init',data:{marginOpt:gridOptions?.margin,gridMarginOpts:{margin:grid.opts.margin,marginTop:grid.opts.marginTop,marginUnit:grid.opts.marginUnit},styleBeforeApply:grid.el?.style?.cssText?.substring(0,200)},timestamp:Date.now(),hypothesisId:'H3,H4'})}).catch(()=>{});
      // #endregion
      applyMarginCSS(grid, gridOptions?.margin ?? 10);

      if (col.initialWidgets?.length) {
        col.initialWidgets.forEach((w) => {
          const id = w.id || getNextWidgetId();
          grid.addWidget({ ...w, id, w: 12, x: 0, content: w.content || id });
        });
      }

      function renderIfNeeded(n) {
        if (!n.el) return;
        const contentEl = n.el.querySelector('.grid-stack-item-content');
        if (!contentEl || contentEl.querySelector('.widget-inner')) return;
        if (!n.id) n.id = getNextWidgetId();
        if (!n.content) n.content = n.id;
        contentEl.innerHTML = renderWidgetHTML(n);
      }

      function syncCount() {
        setColWidgetCounts((prev) => {
          const next = [...prev];
          next[colIndex] = grid.getGridItems().length;
          return next;
        });
      }

      grid.on('added', (ev, items) => {
        items.forEach((n) => {
          renderIfNeeded(n);
          if (n.el) updateWidgetInfo(n.el, n);
        });
        setTimeout(() => items.forEach(renderIfNeeded), 50);
        syncCount();
        onEvent?.('added', items);
        // #region agent log
        setTimeout(() => {
          const firstItem = grid.getGridItems()[0];
          if (firstItem) {
            const content = firstItem.querySelector('.grid-stack-item-content');
            const computed = content ? window.getComputedStyle(content) : null;
            const gridStyle = grid.el.style;
            fetch('http://127.0.0.1:7594/ingest/7bf8ff2b-c413-4255-b7f4-3989d1d6f455',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'d8677d'},body:JSON.stringify({sessionId:'d8677d',location:'DashboardSection.jsx:added',message:'widget added - checking computed styles',data:{gridCSSVars:{top:gridStyle.getPropertyValue('--gs-item-margin-top'),right:gridStyle.getPropertyValue('--gs-item-margin-right')},computedInsets:{top:computed?.top,right:computed?.right,bottom:computed?.bottom,left:computed?.left,position:computed?.position},itemStyle:firstItem.style.cssText?.substring(0,150)},timestamp:Date.now(),hypothesisId:'H2,H5'})}).catch(()=>{});
          }
        }, 200);
        // #endregion
      });
      grid.on('dropped', (ev, prev, newW) => {
        if (newW.el) grid.update(newW.el, { w: 12, x: 0 });
        renderIfNeeded(newW);
        setTimeout(() => renderIfNeeded(newW), 50);
        syncCount();
        onEvent?.('dropped', [newW]);
      });
      grid.on('removed', (ev, items) => {
        syncCount();
        onEvent?.('removed', items);
      });
      grid.on('change', (ev, items) => {
        items.forEach((n) => {
          if (n.el) updateWidgetInfo(n.el, n);
        });
        onEvent?.('change', items);
      });
      grid.on('dragstart', (ev, elItem) => onEvent?.('dragstart', [elItem.gridstackNode]));
      grid.on('dragstop', (ev, elItem) => {
        if (elItem.gridstackNode) updateWidgetInfo(elItem, elItem.gridstackNode);
        onEvent?.('dragstop', [elItem.gridstackNode]);
      });
      grid.on('resizestart', (ev, elItem) => onEvent?.('resizestart', [elItem.gridstackNode]));
      grid.on('resizestop', (ev, elItem) => {
        if (elItem.gridstackNode) updateWidgetInfo(elItem, elItem.gridstackNode);
        onEvent?.('resizestop', [elItem.gridstackNode]);
      });

      const handleClick = (e) => {
        onActivateColumn?.(section.id, colIndex);
        const removeBtn = e.target.closest('.widget-remove');
        if (removeBtn) {
          const itemEl = e.target.closest('.grid-stack-item');
          if (itemEl) grid.removeWidget(itemEl);
          return;
        }
        const itemEl = e.target.closest('.grid-stack-item');
        if (itemEl?.gridstackNode) onSelectWidget?.(itemEl.gridstackNode.id);
      };

      gridEl.addEventListener('click', handleClick);
      cleanups.push(() => {
        gridEl.removeEventListener('click', handleClick);
        grid.offAll();
        grid.destroy(false);
      });
    });

    return () => {
      cleanups.forEach((fn) => fn());
      gridRefs.current = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    gridRefs.current.forEach((grid) => {
      if (!grid || !gridOptions) return;
      grid.batchUpdate();
      if (gridOptions.column !== undefined) grid.column(gridOptions.column);
      if (gridOptions.cellHeight !== undefined) grid.cellHeight(gridOptions.cellHeight);
      if (gridOptions.float !== undefined) grid.float(gridOptions.float);
      if (gridOptions.staticGrid !== undefined) grid.setStatic(gridOptions.staticGrid);
      if (gridOptions.animate !== undefined)
        grid.el.classList.toggle('grid-stack-animate', !!gridOptions.animate);
      if (gridOptions.disableDrag !== undefined) grid.enableMove(!gridOptions.disableDrag);
      if (gridOptions.disableResize !== undefined) grid.enableResize(!gridOptions.disableResize);
      if (gridOptions.maxRow !== undefined) {
        grid.opts.maxRow = gridOptions.maxRow;
        grid.engine.maxRow = gridOptions.maxRow;
      }
      if (gridOptions.minRow !== undefined) grid.opts.minRow = gridOptions.minRow;
      if (gridOptions.removable !== undefined) grid.opts.removable = gridOptions.removable;
      if (gridOptions.rtl !== undefined && grid.opts.rtl !== gridOptions.rtl) {
        grid.opts.rtl = gridOptions.rtl;
        grid.el.style.direction = gridOptions.rtl ? 'rtl' : 'ltr';
      }
      if (gridOptions.sizeToContent !== undefined)
        grid.opts.sizeToContent = gridOptions.sizeToContent;
      if (gridOptions.alwaysShowResizeHandle !== undefined)
        grid.opts.alwaysShowResizeHandle = gridOptions.alwaysShowResizeHandle;
      grid.batchUpdate(false);
      if (gridOptions.margin !== undefined) {
        grid.margin(gridOptions.margin);
        applyMarginCSS(grid, gridOptions.margin);
      }
    });
  }, [gridOptions]);

  useEffect(() => {
    const isPreview = mode === 'preview';
    gridRefs.current.forEach((grid) => {
      if (!grid) return;
      grid.setStatic(isPreview || !!gridOptions?.staticGrid);
      grid.opts.acceptWidgets = !isPreview;
    });
  }, [mode, gridOptions?.staticGrid]);

  useEffect(() => {
    gridRefs.current.forEach((grid) => {
      if (!grid) return;
      grid.getGridItems().forEach((el) => {
        el.classList.toggle('widget-selected', el.gridstackNode?.id === selectedWidgetId);
      });
    });
  }, [selectedWidgetId]);

  const isPreview = mode === 'preview';
  const collapseEmpty = isPreview ? !!gridOptions.collapseEmpty : false;
  const allEmpty = collapseEmpty && colWidgetCounts.every((c) => c === 0);
  const hasOverrides = sectionOverrides && Object.keys(sectionOverrides).length > 0;

  const sectionClasses = [
    'dashboard-section',
    allEmpty && 'section-all-empty',
    isPreview && 'preview-mode',
  ].filter(Boolean).join(' ');

  const handleSectionOptionChange = (key, value) => {
    onUpdateSectionOptions?.(key, value);
  };

  const handleResetOption = (key) => {
    onUpdateSectionOptions?.(key, undefined);
  };

  return (
    <div className={sectionClasses}>
      <div className="section-header">
        <span className="section-label">
          {section.label}
          {section.desc && <span className="section-desc"> &mdash; {section.desc}</span>}
          {allEmpty && <span className="section-all-empty-msg">(all columns empty)</span>}
        </span>
        {!isPreview && (
          <div className="section-controls">
            <button
              className={`btn btn-sm section-ctrl-btn section-gear-btn${showSettings ? ' active' : ''}${hasOverrides ? ' has-overrides' : ''}`}
              onClick={() => setShowSettings((v) => !v)}
              title="Section options"
            >
              &#9881;
            </button>
            {!isFirst && (
              <button className="btn btn-sm section-ctrl-btn" onClick={onMoveUp} title="Move up">
                &#8593;
              </button>
            )}
            {!isLast && (
              <button className="btn btn-sm section-ctrl-btn" onClick={onMoveDown} title="Move down">
                &#8595;
              </button>
            )}
            <button
              className="btn btn-sm btn-danger section-ctrl-btn"
              onClick={onRemove}
              title="Remove section"
            >
              &times;
            </button>
          </div>
        )}
      </div>

      {!isPreview && showSettings && (
        <div className="section-settings">
          <div className="section-settings-header">
            <span>Section Options</span>
            {hasOverrides && (
              <span className="section-overrides-badge">
                {Object.keys(sectionOverrides).length} override{Object.keys(sectionOverrides).length > 1 ? 's' : ''}
              </span>
            )}
          </div>
          <div className="section-settings-body">
            <GridOptionControls
              options={gridOptions}
              onChange={handleSectionOptionChange}
              overrideMode
              overrides={sectionOverrides}
              onReset={handleResetOption}
              sectionOnly
            />
          </div>
        </div>
      )}

      <div className={`section-columns${allEmpty ? ' section-columns-hidden' : ''}`}>
        {section.columns.map((col, i) => {
          const isActive =
            activeColumn?.sectionId === section.id && activeColumn?.colIndex === i;
          const isEmpty = collapseEmpty && colWidgetCounts[i] === 0;
          return (
            <div
              key={col.id}
              className={`section-column${isActive ? ' active' : ''}${isEmpty ? ' empty' : ''}`}
              style={isEmpty ? { flex: '0 0 32px' } : { flex: col.width }}
              ref={(el) => {
                colRefs.current[i] = el;
              }}
              onClick={isEmpty ? () => onActivateColumn?.(section.id, i) : undefined}
            >
              <div className="grid-stack" />
            </div>
          );
        })}
      </div>
    </div>
  );
});

export default DashboardSection;
