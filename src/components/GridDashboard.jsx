import { useEffect, useRef, useCallback, useImperativeHandle, forwardRef } from 'react';
import { GridStack } from 'gridstack';
import 'gridstack/dist/gridstack.min.css';

const DEFAULT_OPTIONS = {
  column: 12,
  cellHeight: 80,
  margin: 10,
  float: false,
  animate: true,
  staticGrid: false,
  maxRow: 0,
  minRow: 0,
  disableDrag: false,
  disableResize: false,
  removable: false,
  rtl: false,
  sizeToContent: false,
  alwaysShowResizeHandle: 'mobile',
  resizable: { handles: 'e,se,s,sw,w' },
  acceptWidgets: true,
};

const INITIAL_WIDGETS = [
  { id: 'widget-1', x: 0, y: 0, w: 4, h: 2, content: 'Widget 1' },
  { id: 'widget-2', x: 4, y: 0, w: 4, h: 3, content: 'Widget 2' },
  { id: 'widget-3', x: 8, y: 0, w: 4, h: 2, content: 'Widget 3' },
  { id: 'widget-4', x: 0, y: 2, w: 6, h: 2, content: 'Widget 4' },
];

let widgetCounter = 5;

function renderWidgetHTML(w) {
  const id = w.id || `widget-${widgetCounter++}`;
  const origW = w.w ?? 1;
  const origH = w.h ?? 1;
  const origX = w.x ?? '?';
  const origY = w.y ?? '?';
  return `<button class="widget-remove" title="Remove widget">&times;</button>
    <div class="widget-inner" data-widget-id="${id}" data-orig-w="${origW}" data-orig-h="${origH}" data-orig-x="${origX}" data-orig-y="${origY}">
    <div class="widget-title">${w.content || id}</div>
    <div class="widget-info">
      <span class="widget-info-id">id: ${id}</span>
      <span class="widget-info-orig">original: (${origX},${origY}) ${origW}x${origH}</span>
      <span class="widget-info-live">current: (${origX},${origY}) ${origW}x${origH}</span>
    </div>
  </div>`;
}

function updateWidgetInfo(el, node) {
  if (!node) return;
  const liveEl = el.querySelector('.widget-info-live');
  if (liveEl) {
    liveEl.textContent = `current: (${node.x},${node.y}) ${node.w}x${node.h}`;
  }
  const inner = el.querySelector('.widget-inner');
  const origW = inner?.dataset.origW;
  const origH = inner?.dataset.origH;
  if (origW && origH) {
    const changed = String(node.w) !== origW || String(node.h) !== origH ||
      String(node.x) !== inner.dataset.origX || String(node.y) !== inner.dataset.origY;
    const liveSpan = el.querySelector('.widget-info-live');
    if (liveSpan) {
      liveSpan.classList.toggle('widget-info-changed', changed);
    }
  }
}

const GridDashboard = forwardRef(function GridDashboard(
  { gridOptions, onEvent, selectedWidgetId, onSelectWidget },
  ref
) {
  const containerRef = useRef(null);
  const gridRef = useRef(null);

  const logEvent = useCallback(
    (name, items) => {
      if (onEvent) onEvent(name, items);
    },
    [onEvent]
  );

  useImperativeHandle(ref, () => ({
    getGrid: () => gridRef.current,
    addWidget: (opts) => {
      const grid = gridRef.current;
      if (!grid) return;
      const id = opts.id || `widget-${widgetCounter++}`;
      const w = { ...opts, id };
      grid.addWidget(w);
    },
    removeAll: () => {
      gridRef.current?.removeAll();
    },
    compact: (layout) => {
      gridRef.current?.compact(layout);
    },
    save: () => {
      if (!gridRef.current) return [];
      return gridRef.current.save(false);
    },
    load: (items) => {
      gridRef.current?.load(items);
    },
    enableGrid: () => {
      gridRef.current?.enable();
    },
    disableGrid: () => {
      gridRef.current?.disable();
    },
    updateWidget: (id, opts) => {
      const grid = gridRef.current;
      if (!grid) return;
      const items = grid.getGridItems();
      const el = items.find(
        (item) => item.gridstackNode?.id === id
      );
      if (el) {
        grid.update(el, opts);
        updateWidgetInfo(el, el.gridstackNode);
      }
    },
    getWidgetNodes: () => {
      return gridRef.current?.engine?.nodes || [];
    },
    addSection: (templateWidgets) => {
      const grid = gridRef.current;
      if (!grid) return;

      const nodes = grid.engine?.nodes || [];
      let nextY = 0;
      nodes.forEach((n) => {
        const bottom = (n.y || 0) + (n.h || 1);
        if (bottom > nextY) nextY = bottom;
      });

      const wasFloat = grid.getFloat();
      grid.float(true);
      grid.batchUpdate();
      templateWidgets.forEach((tw) => {
        const id = `widget-${widgetCounter++}`;
        grid.addWidget({
          id,
          x: tw.x,
          y: nextY + (tw.y || 0),
          w: tw.w,
          h: tw.h,
          content: id,
        });
      });
      grid.batchUpdate(false);
      if (!wasFloat) grid.float(false);
    },
  }));

  useEffect(() => {
    if (!containerRef.current) return;

    GridStack.renderCB = (el, w) => {
      el.innerHTML = renderWidgetHTML(w);
    };

    const opts = { ...DEFAULT_OPTIONS, ...gridOptions };
    const grid = GridStack.init(opts, containerRef.current);
    gridRef.current = grid;

    INITIAL_WIDGETS.forEach((w) => grid.addWidget(w));

    const handleRemoveClick = (e) => {
      const removeBtn = e.target.closest('.widget-remove');
      if (!removeBtn) return;
      const itemEl = e.target.closest('.grid-stack-item');
      if (itemEl && grid) {
        grid.removeWidget(itemEl);
      }
    };

    const handleWidgetClick = (e) => {
      if (e.target.closest('.widget-remove')) return;
      const itemEl = e.target.closest('.grid-stack-item');
      if (itemEl && itemEl.gridstackNode && onSelectWidget) {
        onSelectWidget(itemEl.gridstackNode.id);
      }
    };

    const el = containerRef.current;
    el.addEventListener('click', handleRemoveClick);
    el.addEventListener('click', handleWidgetClick);

    function renderIfNeeded(n) {
      if (!n.el) return;
      const contentEl = n.el.querySelector('.grid-stack-item-content');
      if (!contentEl || contentEl.querySelector('.widget-inner')) return;
      if (!n.id) n.id = `widget-${widgetCounter++}`;
      if (!n.content) n.content = n.id;
      contentEl.innerHTML = renderWidgetHTML(n);
    }

    grid.on('added', (event, items) => {
      items.forEach((n) => {
        renderIfNeeded(n);
        if (n.el) updateWidgetInfo(n.el, n);
      });
      setTimeout(() => items.forEach(renderIfNeeded), 50);
      logEvent('added', items);
    });
    grid.on('dropped', (event, previousWidget, newWidget) => {
      renderIfNeeded(newWidget);
      setTimeout(() => renderIfNeeded(newWidget), 50);
      logEvent('dropped', [newWidget]);
    });
    grid.on('removed', (event, items) => logEvent('removed', items));
    grid.on('change', (event, items) => {
      items.forEach((n) => {
        if (n.el) updateWidgetInfo(n.el, n);
      });
      logEvent('change', items);
    });
    grid.on('dragstart', (event, elItem) => logEvent('dragstart', [elItem.gridstackNode]));
    grid.on('dragstop', (event, elItem) => {
      if (elItem.gridstackNode) updateWidgetInfo(elItem, elItem.gridstackNode);
      logEvent('dragstop', [elItem.gridstackNode]);
    });
    grid.on('resizestart', (event, elItem) => logEvent('resizestart', [elItem.gridstackNode]));
    grid.on('resizestop', (event, elItem) => {
      if (elItem.gridstackNode) updateWidgetInfo(elItem, elItem.gridstackNode);
      logEvent('resizestop', [elItem.gridstackNode]);
    });

    return () => {
      el.removeEventListener('click', handleRemoveClick);
      el.removeEventListener('click', handleWidgetClick);
      grid.offAll();
      grid.destroy(false);
      gridRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Apply grid options changes dynamically
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || !gridOptions) return;

    if (gridOptions.column !== undefined) grid.column(gridOptions.column);
    if (gridOptions.cellHeight !== undefined) grid.cellHeight(gridOptions.cellHeight);
    if (gridOptions.margin !== undefined) grid.margin(gridOptions.margin);
    if (gridOptions.float !== undefined) grid.float(gridOptions.float);
    if (gridOptions.staticGrid !== undefined) grid.setStatic(gridOptions.staticGrid);
    if (gridOptions.animate !== undefined) {
      if (gridOptions.animate) {
        grid.el.classList.add('grid-stack-animate');
      } else {
        grid.el.classList.remove('grid-stack-animate');
      }
    }
    if (gridOptions.disableDrag !== undefined) grid.enableMove(!gridOptions.disableDrag);
    if (gridOptions.disableResize !== undefined) grid.enableResize(!gridOptions.disableResize);

    if (gridOptions.maxRow !== undefined) {
      grid.opts.maxRow = gridOptions.maxRow;
      grid.engine.maxRow = gridOptions.maxRow;
    }
    if (gridOptions.minRow !== undefined) {
      grid.opts.minRow = gridOptions.minRow;
    }
    if (gridOptions.removable !== undefined) {
      grid.opts.removable = gridOptions.removable;
    }
    if (gridOptions.rtl !== undefined && grid.opts.rtl !== gridOptions.rtl) {
      grid.opts.rtl = gridOptions.rtl;
      if (gridOptions.rtl) {
        grid.el.style.direction = 'rtl';
      } else {
        grid.el.style.direction = 'ltr';
      }
    }
    if (gridOptions.sizeToContent !== undefined) {
      grid.opts.sizeToContent = gridOptions.sizeToContent;
    }
    if (gridOptions.alwaysShowResizeHandle !== undefined) {
      grid.opts.alwaysShowResizeHandle = gridOptions.alwaysShowResizeHandle;
    }
  }, [gridOptions]);

  // Highlight selected widget
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const items = grid.getGridItems();
    items.forEach((el) => {
      if (el.gridstackNode?.id === selectedWidgetId) {
        el.classList.add('widget-selected');
      } else {
        el.classList.remove('widget-selected');
      }
    });
  }, [selectedWidgetId]);

  return <div ref={containerRef} className="grid-stack" />;
});

export default GridDashboard;
