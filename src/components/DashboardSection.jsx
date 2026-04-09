import { useEffect, useRef, useState, useImperativeHandle, forwardRef } from 'react';
import { GridStack } from 'gridstack';
import { GridOptionControls } from './GridOptionsPanel';
import 'gridstack/dist/gridstack.min.css';
import './WidgetTiles.css';

let widgetCounter = 10;

export function getNextWidgetId() {
  return `w-${widgetCounter++}`;
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

GridStack.renderCB = (el, w) => {
  el.innerHTML = renderWidgetHTML(w);
};

function renderWidgetHTML(w) {
  const id = w.id || getNextWidgetId();
  const origH = w.h ?? 1;
  const origY = w.y ?? '?';

  let innerContent;

  if (w.type === 'metric') {
    innerContent = `<div class="widget-type-tile widget-type-metric">
      <div class="metric-value">1,284</div>
      <div class="metric-label">${escHtml(w.content || 'Metric')}</div>
      <div class="metric-trend trend-up">↑ 12% vs last week</div>
    </div>`;
  } else if (w.type === 'chart') {
    innerContent = `<div class="widget-type-tile widget-type-chart">
      <div class="chart-header">${escHtml(w.content || 'Chart')}</div>
      <div class="chart-area">
        <div class="chart-bars">
          <div class="chart-bar" style="height:60%"></div>
          <div class="chart-bar" style="height:80%"></div>
          <div class="chart-bar" style="height:45%"></div>
          <div class="chart-bar" style="height:90%"></div>
          <div class="chart-bar" style="height:55%"></div>
          <div class="chart-bar" style="height:70%"></div>
          <div class="chart-bar" style="height:85%"></div>
          <div class="chart-bar" style="height:40%"></div>
        </div>
      </div>
      <div class="chart-legend"><span class="legend-dot"></span>Series A</div>
    </div>`;
  } else if (w.type === 'text') {
    innerContent = `<div class="widget-type-tile widget-type-text">
      <div class="text-title">${escHtml(w.content || 'Description')}</div>
      <div class="text-body">
        <div class="text-line"></div>
        <div class="text-line"></div>
        <div class="text-line text-line-short"></div>
        <div class="text-line"></div>
        <div class="text-line text-line-short"></div>
      </div>
    </div>`;
  } else if (w.type === 'table') {
    innerContent = `<div class="widget-type-tile widget-type-table">
      <div class="table-title">${escHtml(w.content || 'Table')}</div>
      <table class="tile-table">
        <thead><tr><th>Name</th><th>Value</th><th>Change</th></tr></thead>
        <tbody>
          <tr><td>Alpha</td><td>1,204</td><td class="trend-up">+4.2%</td></tr>
          <tr><td>Beta</td><td>867</td><td class="trend-down">-1.8%</td></tr>
          <tr><td>Gamma</td><td>2,341</td><td class="trend-up">+8.1%</td></tr>
          <tr><td>Delta</td><td>543</td><td class="trend-down">-0.4%</td></tr>
        </tbody>
      </table>
    </div>`;
  } else if (w.type === 'pages-list') {
    const header = escHtml(w.content || 'Pages');
    const row = (thumbClass, t, place, date) => {
      const et = escHtml(t);
      return `<div class="page-list-row" data-row-title="${et}">
        <div class="page-list-thumb ${thumbClass}" aria-hidden="true"></div>
        <div class="page-list-body">
          <div class="page-list-kind">Page</div>
          <div class="page-list-title">${et}</div>
          <div class="page-list-meta"><span class="page-list-place">${escHtml(place)}</span> <span class="page-list-on">on ${escHtml(date)}</span></div>
        </div>
        <div class="page-item-menu-wrap">
          <button type="button" class="page-item-menu-btn" aria-expanded="false" aria-haspopup="true" aria-label="Options for ${et}">⋮</button>
          <div class="page-item-menu" role="menu">
            <button type="button" class="page-item-menu-item" role="menuitem" data-action="open">Open</button>
            <button type="button" class="page-item-menu-item" role="menuitem" data-action="edit">Edit</button>
            <button type="button" class="page-item-menu-item" role="menuitem" data-action="share">Share</button>
            <button type="button" class="page-item-menu-item page-item-menu-item-danger" role="menuitem" data-action="remove">Remove</button>
          </div>
        </div>
      </div>`;
    };
    innerContent = `<div class="widget-type-tile widget-type-pages">
      <div class="pages-header">${header}</div>
      <div class="pages-tabs" role="tablist">
        <button type="button" class="pages-tab is-active" data-pages-tab="latest">Latest</button>
        <button type="button" class="pages-tab" data-pages-tab="popular">Popular</button>
      </div>
      <div class="pages-list">
        ${row('page-thumb-a', 'Pdf Content', 'All Employees', 'Mar 14, 2024')}
        ${row('page-thumb-b', 'Sight seeing in SFO', 'San Francisco', 'Mar 12, 2024')}
        ${row('page-thumb-c', 'Quarterly overview', 'Test Site Rakesh', 'Feb 2, 2024')}
        ${row('page-thumb-d', 'Night market walkthrough', 'Taipei', 'Jan 18, 2024')}
      </div>
      <div class="pages-footer">
        <button type="button" class="pages-show-more">Show more</button>
      </div>
    </div>`;
  } else if (w.type === 'async-metric' || w.type === 'async-chart') {
    const asyncType = w.type === 'async-metric' ? 'metric' : 'chart';
    innerContent = `<div class="widget-type-tile widget-type-async widget-async-loading" data-async-type="${asyncType}" data-async-delay="${w.asyncDelay || 2}">
      <div class="skeleton-header"></div>
      <div class="skeleton-line"></div>
      <div class="skeleton-line skeleton-line-short"></div>
      <div class="skeleton-line"></div>
    </div>`;
  } else {
    innerContent = `<div class="widget-title">${escHtml(w.content || id)}</div>
    <div class="widget-info">
      <span class="widget-info-id">id: ${escHtml(id)}</span>
      <span class="widget-info-orig">row: ${origY}, h: ${origH}</span>
      <span class="widget-info-live">row: ${origY}, h: ${origH}</span>
    </div>`;
  }

  return `<button class="widget-remove" title="Remove widget">&times;</button>
    <div class="widget-inner" data-widget-id="${id}" data-orig-h="${origH}" data-orig-y="${origY}">
    ${innerContent}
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
}

function buildGridOpts(gridOptions, isFlex = false) {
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
    // Flex layout: resize width (e/w handles); column layout: resize height (s handle)
    resizable: isFlex ? { handles: 'e, w' } : { handles: 's' },
    maxRow: gridOptions?.maxRow || 0,
    minRow: gridOptions?.minRow || 0,
  };
}

function scheduleAsyncLoad(grid, n) {
  const delay = (n.asyncDelay || 2) * 1000;
  return setTimeout(() => {
    if (!grid || !n.el) return;
    const inner = n.el.querySelector('.widget-inner');
    if (!inner) return;
    const asyncEl = inner.querySelector('.widget-type-async');
    if (!asyncEl) return;
    const asyncType = asyncEl.dataset.asyncType;

    const loadedHTML = asyncType === 'chart'
      ? `<div class="widget-type-tile widget-type-chart">
           <div class="chart-header">${escHtml(n.content || 'Chart')}</div>
           <div class="chart-area"><div class="chart-bars">
             <div class="chart-bar" style="height:60%"></div>
             <div class="chart-bar" style="height:80%"></div>
             <div class="chart-bar" style="height:45%"></div>
             <div class="chart-bar" style="height:90%"></div>
             <div class="chart-bar" style="height:55%"></div>
             <div class="chart-bar" style="height:70%"></div>
             <div class="chart-bar" style="height:85%"></div>
             <div class="chart-bar" style="height:40%"></div>
           </div></div>
           <div class="chart-legend"><span class="legend-dot"></span>Series A</div>
         </div>`
      : `<div class="widget-type-tile widget-type-metric">
           <div class="metric-value">1,284</div>
           <div class="metric-label">${escHtml(n.content || 'Metric')}</div>
           <div class="metric-trend trend-up">↑ 12% vs last week</div>
         </div>`;

    inner.querySelector('.widget-type-async').outerHTML = loadedHTML;

    const badge = document.createElement('div');
    badge.className = 'async-loaded-badge';
    badge.textContent = `✓ loaded in ${n.asyncDelay || 2}s`;
    inner.appendChild(badge);

    if (asyncType === 'chart' && !grid.opts.sizeToContent) {
      const currentH = n.h || 3;
      if (currentH < 5) {
        grid.update(n.el, { h: 5 });
      }
    }
  }, delay);
}

const BG_PRESETS = [
  { label: 'None', value: '' },
  { label: 'Subtle grey', value: '#1e1e2e' },
  { label: 'Blue tint', value: '#0f1f3d' },
  { label: 'Green tint', value: '#0f2818' },
  { label: 'Purple tint', value: '#1a0f2e' },
  { label: 'Warm dark', value: '#2a1a0f' },
  { label: 'Slate', value: '#162032' },
  { label: 'Charcoal', value: '#1a1a1a' },
];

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
    background = '',
    onUpdateBackground = null,
    onUpdateLabel = null,
    noDataStrategy = 'reflow',
    onUpdateColumnHeightStrategy = null,
  },
  ref
) {
  const colRefs = useRef([]);
  const gridRefs = useRef([]);
  const savedPositionsRef = useRef(null);
  const [colWidgetCounts, setColWidgetCounts] = useState(
    () => section.columns.map((col) => col.initialWidgets?.length || 0)
  );
  const [showSettings, setShowSettings] = useState(false);
  const [editingLabel, setEditingLabel] = useState(false);
  const [draftLabel, setDraftLabel] = useState(section.label);

  useEffect(() => { setDraftLabel(section.label); }, [section.label]);

  useImperativeHandle(ref, () => ({
    addWidgetToColumn: (colIndex, opts) => {
      const grid = gridRefs.current[colIndex];
      if (!grid) return;
      const id = opts.id || getNextWidgetId();
      if (section.templateId === 'flex') {
        grid.addWidget({ ...opts, id, content: opts.content || id });
      } else {
        grid.addWidget({ ...opts, id, w: 12, x: 0, content: opts.content || id });
      }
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
      const isFlex = section.templateId === 'flex';
      columnData.forEach((cd, i) => {
        const g = gridRefs.current[i];
        if (g && cd.widgets) {
          const normalized = isFlex
            ? cd.widgets
            : cd.widgets.map((w) => ({ ...w, w: 12, x: 0 }));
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
          el.classList.toggle('widget-excluded', !!el.gridstackNode.excluded);
          el.classList.toggle('widget-no-data', !!el.gridstackNode.noData);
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
    const cleanups = [];

    const closePageMenus = (e) => {
      if (e.target.closest?.('.page-item-menu-wrap')) return;
      document.querySelectorAll('.page-item-menu.is-open').forEach((menu) => {
        menu.classList.remove('is-open');
        const btn = menu.parentElement?.querySelector('.page-item-menu-btn');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });
    };
    document.addEventListener('click', closePageMenus);
    cleanups.push(() => document.removeEventListener('click', closePageMenus));

    const isFlex = section.templateId === 'flex';

    section.columns.forEach((col, colIndex) => {
      const wrapper = colRefs.current[colIndex];
      if (!wrapper) return;
      const gridEl = wrapper.querySelector('.grid-stack');
      if (!gridEl) return;

      const grid = GridStack.init(buildGridOpts(gridOptions, isFlex), gridEl);
      gridRefs.current[colIndex] = grid;
      applyMarginCSS(grid, gridOptions?.margin ?? 10);

      if (col.initialWidgets?.length) {
        col.initialWidgets.forEach((widgetDef) => {
          const id = widgetDef.id || getNextWidgetId();
          if (isFlex) {
            grid.addWidget({ ...widgetDef, id, content: widgetDef.content || id });
          } else {
            grid.addWidget({ ...widgetDef, id, w: 12, x: 0, content: widgetDef.content || id });
          }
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
        items.forEach((n) => {
          if (n.el) {
            n.el.classList.toggle('widget-excluded', !!n.excluded);
            n.el.classList.toggle('widget-no-data', !!n.noData);
          }
        });
        setTimeout(() => items.forEach(renderIfNeeded), 50);
        syncCount();
        onEvent?.('added', items);
        items.forEach((n) => {
          if (n.type === 'async-metric' || n.type === 'async-chart') {
            const timerId = scheduleAsyncLoad(grid, n);
            cleanups.push(() => clearTimeout(timerId));
          }
        });
      });
      grid.on('dropped', (ev, prev, newW) => {
        if (!isFlex && newW.el) grid.update(newW.el, { w: 12, x: 0 });
        renderIfNeeded(newW);
        setTimeout(() => renderIfNeeded(newW), 50);
        if (newW.type === 'async-metric' || newW.type === 'async-chart') {
          const timerId = scheduleAsyncLoad(grid, newW);
          cleanups.push(() => clearTimeout(timerId));
        }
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

        const itemEl = e.target.closest('.grid-stack-item');
        const widgetId = itemEl?.gridstackNode?.id;

        const tab = e.target.closest('.pages-tab');
        if (tab) {
          e.stopPropagation();
          const tabsRoot = tab.closest('.pages-tabs');
          tabsRoot?.querySelectorAll('.pages-tab').forEach((t) => {
            t.classList.toggle('is-active', t === tab);
          });
          return;
        }

        if (e.target.closest('.pages-show-more')) {
          e.stopPropagation();
          onEvent?.('tile-menu', [
            { detail: widgetId ? `show more (widget ${widgetId})` : 'show more (pages list)' },
          ]);
          if (widgetId) onSelectWidget?.(widgetId);
          return;
        }

        const menuBtn = e.target.closest('.page-item-menu-btn');
        if (menuBtn) {
          e.stopPropagation();
          const wrap = menuBtn.closest('.page-item-menu-wrap');
          const menu = wrap?.querySelector('.page-item-menu');
          const willOpen = !menu?.classList.contains('is-open');
          document.querySelectorAll('.page-item-menu.is-open').forEach((m) => {
            if (m !== menu) {
              m.classList.remove('is-open');
              m.parentElement?.querySelector('.page-item-menu-btn')?.setAttribute('aria-expanded', 'false');
            }
          });
          menu?.classList.toggle('is-open', willOpen);
          menuBtn.setAttribute('aria-expanded', String(!!willOpen));
          if (widgetId) onSelectWidget?.(widgetId);
          return;
        }

        const menuItem = e.target.closest('.page-item-menu-item');
        if (menuItem) {
          e.stopPropagation();
          const row = menuItem.closest('.page-list-row');
          const rowTitle = row?.dataset.rowTitle || '';
          const action = menuItem.dataset.action || '';
          menuItem.closest('.page-item-menu')?.classList.remove('is-open');
          menuItem.closest('.page-item-menu-wrap')?.querySelector('.page-item-menu-btn')?.setAttribute('aria-expanded', 'false');
          onEvent?.('tile-menu', [
            {
              detail: `${action}: "${rowTitle}"${widgetId ? ` — widget ${widgetId}` : ''}`,
            },
          ]);
          if (widgetId) onSelectWidget?.(widgetId);
          return;
        }

        const removeBtn = e.target.closest('.widget-remove');
        if (removeBtn) {
          const rmItem = e.target.closest('.grid-stack-item');
          if (rmItem) grid.removeWidget(rmItem);
          return;
        }
        if (widgetId) onSelectWidget?.(widgetId);
      };

      const stopPagesPointer = (e) => {
        const el = e.target;
        if (el.closest?.('.widget-type-pages') && el.closest('button')) {
          e.stopPropagation();
        }
      };
      gridEl.addEventListener('mousedown', stopPagesPointer, true);
      cleanups.push(() => gridEl.removeEventListener('mousedown', stopPagesPointer, true));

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
    const isPreview = mode === 'preview';

    gridRefs.current.forEach((grid) => {
      if (!grid) return;

      if (isPreview) {
        const items = grid.getGridItems();

        // Save full node data for every item so we can restore later.
        // savedPositionsRef maps widgetId → { x, y, w, h, detached }
        // detached=true means we called removeWidget so engine doesn't see it.
        if (!savedPositionsRef.current) savedPositionsRef.current = {};
        items.forEach((el) => {
          const n = el.gridstackNode;
          if (n?.id && !savedPositionsRef.current[n.id]) {
            savedPositionsRef.current[n.id] = { x: n.x, y: n.y, w: n.w, h: n.h, detached: false };
          }
        });

        // Determine what to do with each item.
        const toDetach = []; // items to removeWidget from engine

        items.forEach((el) => {
          const n = el.gridstackNode;
          if (!n) return;
          // Reset any leftover styles first (handles strategy change while already in preview)
          el.style.display = '';
          const content = el.querySelector('.grid-stack-item-content');
          if (content) content.style.visibility = '';

          if (n.excluded) {
            el.style.display = 'none';
            toDetach.push(el);
          } else if (n.noData) {
            if (noDataStrategy === 'preserve-gap') {
              if (content) content.style.visibility = 'hidden';
            } else if (noDataStrategy === 'reflow') {
              el.style.display = 'none';
              toDetach.push(el);
            } else {
              // 'collapse': display:none but keep in engine — intentionally shows the gap problem
              el.style.display = 'none';
            }
          }
        });

        // Remove detached items from the engine (keeps DOM element, removes grid node).
        // This is what allows compact() to treat that space as empty.
        toDetach.forEach((el) => {
          const id = el.gridstackNode?.id;
          if (id && savedPositionsRef.current[id]) {
            savedPositionsRef.current[id].detached = true;
          }
          grid.removeWidget(el, false);
        });

        // Compact fills the freed space (only meaningful when items were detached).
        if (toDetach.length > 0) {
          grid.compact();
        }
      } else {
        // ── Builder restore ──
        if (savedPositionsRef.current) {
          const saved = savedPositionsRef.current;

          // Items still in the engine: restore positions and visibility.
          grid.getGridItems().forEach((el) => {
            el.style.display = '';
            const content = el.querySelector('.grid-stack-item-content');
            if (content) content.style.visibility = '';
            const n = el.gridstackNode;
            if (n?.id && saved[n.id]) {
              grid.update(el, { x: saved[n.id].x, y: saved[n.id].y, w: saved[n.id].w, h: saved[n.id].h });
            }
          });

          // Items that were detached from the engine: re-add via makeWidget.
          Object.entries(saved).forEach(([id, pos]) => {
            if (!pos.detached) return;
            // Find the DOM element — it's still in the grid container but has no gridstackNode
            const gridEl = grid.el;
            const el = Array.from(gridEl.querySelectorAll('.grid-stack-item')).find(
              (item) => !item.gridstackNode && item.querySelector(`[data-widget-id="${id}"]`)
            );
            if (!el) return;
            el.style.display = '';
            el.setAttribute('gs-id', id);
            el.setAttribute('gs-x', pos.x);
            el.setAttribute('gs-y', pos.y);
            el.setAttribute('gs-w', pos.w);
            el.setAttribute('gs-h', pos.h);
            grid.makeWidget(el);
          });

          savedPositionsRef.current = null;
        } else {
          grid.getGridItems().forEach((el) => {
            el.style.display = '';
            const content = el.querySelector('.grid-stack-item-content');
            if (content) content.style.visibility = '';
          });
        }

        // Restore builder visual classes.
        grid.getGridItems().forEach((el) => {
          const n = el.gridstackNode;
          if (!n) return;
          el.classList.toggle('widget-excluded', !!n.excluded);
          el.classList.toggle('widget-no-data', !!n.noData);
        });
      }
    });
  }, [mode, noDataStrategy]);

  useEffect(() => {
    gridRefs.current.forEach((grid) => {
      if (!grid) return;
      grid.getGridItems().forEach((el) => {
        el.classList.toggle('widget-selected', el.gridstackNode?.id === selectedWidgetId);
      });
    });
  }, [selectedWidgetId]);

  const isPreview = mode === 'preview';
  const isFlex = section.templateId === 'flex';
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
    <div className={sectionClasses} style={background ? { background } : undefined}>
      <div className="section-header">
        <span className="section-label">
          {!isPreview && editingLabel ? (
            <input
              className="section-label-input"
              value={draftLabel}
              autoFocus
              onChange={(e) => setDraftLabel(e.target.value)}
              onBlur={() => {
                setEditingLabel(false);
                if (draftLabel.trim()) onUpdateLabel?.(draftLabel.trim());
                else setDraftLabel(section.label);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') { e.target.blur(); }
                if (e.key === 'Escape') { setDraftLabel(section.label); setEditingLabel(false); }
              }}
            />
          ) : (
            <span
              className={`section-label-text${!isPreview ? ' section-label-editable' : ''}`}
              onClick={() => { if (!isPreview) setEditingLabel(true); }}
            >
              {section.label}
              {!isPreview && <span className="section-label-edit-hint">✏</span>}
            </span>
          )}
          {section.desc && !editingLabel && <span className="section-desc"> — {section.desc}</span>}
          {allEmpty && !editingLabel && <span className="section-all-empty-msg">(all columns empty)</span>}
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
          <div className="section-bg-picker">
            <div className="section-bg-picker-label">Background</div>
            <div className="section-bg-swatches">
              {BG_PRESETS.map((p) => (
                <button
                  key={p.value}
                  className={`section-bg-swatch${background === p.value ? ' active' : ''}`}
                  style={p.value ? { background: p.value } : undefined}
                  title={p.label}
                  onClick={() => onUpdateBackground?.(p.value)}
                />
              ))}
            </div>
          </div>
          {!isFlex && <div className="section-col-strategy">
            <div className="section-col-strategy-label">Column Heights</div>
            <div className="section-col-strategy-btns">
              {[
                { value: 'equal', label: 'Equal (stretch)', help: 'All columns grow to match the tallest. Shorter columns have whitespace at the bottom.' },
                { value: 'independent', label: 'Independent', help: 'Each column sizes to its own content. No cross-column alignment.' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  className={`strategy-btn${(section.columnHeightStrategy || 'equal') === opt.value ? ' active' : ''}`}
                  title={opt.help}
                  onClick={() => onUpdateColumnHeightStrategy?.(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>}
        </div>
      )}

      <div
        className={`section-columns${allEmpty ? ' section-columns-hidden' : ''}`}
        style={section.columnHeightStrategy === 'independent' ? { alignItems: 'flex-start' } : undefined}
      >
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
