import { useRef, useMemo, useImperativeHandle, forwardRef } from 'react';
import DashboardSection from './DashboardSection';
import './SectionUX.css';

const GLOBAL_ONLY_KEYS = new Set(['column', 'rtl', 'animate', 'alwaysShowResizeHandle']);

function resolveOptions(globalDefaults, overrides) {
  if (!overrides || Object.keys(overrides).length === 0) return globalDefaults;
  const merged = { ...globalDefaults };
  for (const key of Object.keys(overrides)) {
    if (!GLOBAL_ONLY_KEYS.has(key)) {
      merged[key] = overrides[key];
    }
  }
  return merged;
}

const GridDashboard = forwardRef(function GridDashboard(
  {
    sections,
    gridOptions,
    sectionOverrides,
    onUpdateSectionOptions,
    onEvent,
    selectedWidgetId,
    onSelectWidget,
    activeColumn,
    onActiveColumnChange,
    onRemoveSection,
    onMoveSection,
    onLoadLayout,
    onUpdateSectionLabel,
    onUpdateSectionBackground,
    mode,
    noDataStrategy,
    onUpdateColumnHeightStrategy,
  },
  ref
) {
  const sectionRefs = useRef({});

  const resolvedOptionsMap = useMemo(() => {
    const map = {};
    sections.forEach((s) => {
      map[s.id] = resolveOptions(gridOptions, sectionOverrides?.[s.id]);
    });
    return map;
  }, [sections, gridOptions, sectionOverrides]);

  useImperativeHandle(ref, () => ({
    addWidget: (opts) => {
      if (!activeColumn) {
        const first = sections[0];
        if (first) {
          sectionRefs.current[first.id]?.addWidgetToColumn(0, opts);
        }
        return;
      }
      const sRef = sectionRefs.current[activeColumn.sectionId];
      sRef?.addWidgetToColumn(activeColumn.colIndex, opts);
    },

    removeAll: () => {
      Object.values(sectionRefs.current).forEach((s) => s?.removeAllWidgets());
    },

    compact: (layout) => {
      Object.values(sectionRefs.current).forEach((s) => s?.compact(layout));
    },

    save: () =>
      sections.map((section) => {
        const sRef = sectionRefs.current[section.id];
        const columnData = sRef?.save() || section.columns.map((c) => ({ width: c.width, widgets: [] }));
        return {
          id: section.id,
          templateId: section.templateId,
          label: section.label,
          desc: section.desc,
          ...(section.background ? { background: section.background } : {}),
          columns: section.columns.map((col, ci) => ({
            id: col.id,
            width: col.width,
            initialWidgets: columnData[ci]?.widgets || [],
          })),
        };
      }),

    load: (data) => {
      if (Array.isArray(data) && onLoadLayout) {
        onLoadLayout(data);
      }
    },

    enableGrid: () => {
      Object.values(sectionRefs.current).forEach((s) => s?.enable());
    },

    disableGrid: () => {
      Object.values(sectionRefs.current).forEach((s) => s?.disable());
    },

    updateWidget: (widgetId, opts) => {
      for (const sRef of Object.values(sectionRefs.current)) {
        if (sRef?.updateWidget(widgetId, opts)) return;
      }
    },

    removeWidget: (widgetId) => {
      for (const sRef of Object.values(sectionRefs.current)) {
        if (sRef?.removeWidget(widgetId)) return true;
      }
      return false;
    },

    getWidgetNodes: () => {
      const nodes = [];
      Object.values(sectionRefs.current).forEach((s) => {
        if (s) nodes.push(...s.getAllNodes());
      });
      return nodes;
    },
  }));

  if (!sections.length) {
    return (
      <div className="empty-state">
        Click a Section Template in the sidebar to add your first section
      </div>
    );
  }

  return (
    <div className="dashboard-sections">
      {sections.map((section, idx) => {
        const resolved = resolvedOptionsMap[section.id] || gridOptions;
        const overridesForSection = sectionOverrides?.[section.id] || {};
        return (
          <DashboardSection
            key={section.id}
            ref={(el) => {
              sectionRefs.current[section.id] = el;
            }}
            section={section}
            gridOptions={resolved}
            globalDefaults={gridOptions}
            sectionOverrides={overridesForSection}
            onUpdateSectionOptions={(key, value) => onUpdateSectionOptions(section.id, key, value)}
            onEvent={onEvent}
            selectedWidgetId={selectedWidgetId}
            onSelectWidget={onSelectWidget}
            activeColumn={activeColumn}
            onActivateColumn={onActiveColumnChange}
            onRemove={() => onRemoveSection(section.id)}
            onMoveUp={() => onMoveSection(section.id, -1)}
            onMoveDown={() => onMoveSection(section.id, 1)}
            isFirst={idx === 0}
            isLast={idx === sections.length - 1}
            background={section.background || ''}
            onUpdateBackground={(color) => onUpdateSectionBackground?.(section.id, color)}
            onUpdateLabel={(label) => onUpdateSectionLabel?.(section.id, label)}
            mode={mode}
            noDataStrategy={noDataStrategy}
            onUpdateColumnHeightStrategy={(strategy) => onUpdateColumnHeightStrategy?.(section.id, strategy)}
          />
        );
      })}
    </div>
  );
});

export default GridDashboard;
