import { useState, useRef, useCallback } from 'react';
import GridDashboard from './components/GridDashboard';
import GridOptionsPanel from './components/GridOptionsPanel';
import AddWidgetPanel from './components/AddWidgetPanel';
import ActionsPanel from './components/ActionsPanel';
import WidgetLibrary from './components/WidgetLibrary';
import SectionTemplates from './components/SectionTemplates';
import EventLog from './components/EventLog';
import SelectedWidgetPanel from './components/SelectedWidgetPanel';
import WhitespacePanel from './components/WhitespacePanel';
import ScenariosPanel from './components/ScenariosPanel';

const INITIAL_OPTIONS = {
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
  collapseEmpty: false,
};

let sectionCounter = 2;

const INITIAL_SECTIONS = [
  {
    id: 'section-1',
    templateId: '2-col-50-50',
    label: 'Section 1',
    desc: '50% / 50%',
    columns: [
      {
        id: 'section-1-col-0',
        width: 6,
        initialWidgets: [
          { id: 'widget-1', x: 0, y: 0, w: 12, h: 2, content: 'Widget 1' },
          { id: 'widget-2', x: 0, y: 2, w: 12, h: 2, content: 'Widget 2' },
        ],
      },
      {
        id: 'section-1-col-1',
        width: 6,
        initialWidgets: [
          { id: 'widget-3', x: 0, y: 0, w: 12, h: 2, content: 'Widget 3' },
          { id: 'widget-4', x: 0, y: 2, w: 12, h: 2, content: 'Widget 4' },
        ],
      },
    ],
  },
];

export default function App() {
  const [gridOptions, setGridOptions] = useState(INITIAL_OPTIONS);
  const [sections, setSections] = useState(INITIAL_SECTIONS);
  const [events, setEvents] = useState([]);
  const [selectedWidgetId, setSelectedWidgetId] = useState(null);
  const [activeColumn, setActiveColumn] = useState(null);
  const [sectionOverrides, setSectionOverrides] = useState({});
  const [noDataStrategy, setNoDataStrategy] = useState('reflow');
  const [mode, setMode] = useState('builder');
  const gridRef = useRef(null);
  const isPreview = mode === 'preview';

  const handleEvent = useCallback((name, items) => {
    setEvents((prev) => {
      const next = [...prev, { name, items, time: new Date() }];
      if (next.length > 500) return next.slice(-300);
      return next;
    });
  }, []);

  const handleClearEvents = useCallback(() => setEvents([]), []);

  const handleAddWidget = useCallback((opts) => {
    gridRef.current?.addWidget(opts);
  }, []);

  const handleAddSection = useCallback((template) => {
    const num = sectionCounter++;
    const sectionId = `section-${num}`;
    setSections((prev) => [
      ...prev,
      {
        id: sectionId,
        templateId: template.id,
        label: `Section ${num}`,
        desc: template.desc,
        columns: template.columns.map((col, i) => ({
          id: `${sectionId}-col-${i}`,
          width: col.width,
          initialWidgets: col.initialWidgets ? [...col.initialWidgets] : [],
        })),
      },
    ]);
  }, []);

  const handleRemoveSection = useCallback((sectionId) => {
    setSections((prev) => prev.filter((s) => s.id !== sectionId));
    setActiveColumn((ac) => (ac?.sectionId === sectionId ? null : ac));
  }, []);

  const handleMoveSection = useCallback((sectionId, direction) => {
    setSections((prev) => {
      const idx = prev.findIndex((s) => s.id === sectionId);
      if (idx < 0) return prev;
      const newIdx = idx + direction;
      if (newIdx < 0 || newIdx >= prev.length) return prev;
      const next = [...prev];
      [next[idx], next[newIdx]] = [next[newIdx], next[idx]];
      return next;
    });
  }, []);

  const handleUpdateSectionOptions = useCallback((sectionId, key, value) => {
    setSectionOverrides((prev) => {
      const current = { ...(prev[sectionId] || {}) };
      if (value === undefined) {
        delete current[key];
      } else {
        current[key] = value;
      }
      if (Object.keys(current).length === 0) {
        const { [sectionId]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [sectionId]: current };
    });
  }, []);

  const handleUpdateSectionLabel = useCallback((sectionId, label) => {
    setSections((prev) =>
      prev.map((s) => (s.id === sectionId ? { ...s, label } : s))
    );
  }, []);

  const handleUpdateSectionBackground = useCallback((sectionId, color) => {
    setSections((prev) =>
      prev.map((s) => (s.id === sectionId ? { ...s, background: color || undefined } : s))
    );
  }, []);

  const handleUpdateNoDataStrategy = useCallback((strategy) => {
    setNoDataStrategy(strategy);
  }, []);

  const handleUpdateColumnHeightStrategy = useCallback((sectionId, strategy) => {
    setSections((prev) =>
      prev.map((s) => (s.id === sectionId ? { ...s, columnHeightStrategy: strategy } : s))
    );
  }, []);

  const handleActiveColumnChange = useCallback((sectionId, colIndex) => {
    setActiveColumn({ sectionId, colIndex });
  }, []);

  const handleSelectWidget = useCallback((id) => {
    setSelectedWidgetId((prev) => (prev === id ? null : id));
  }, []);

  const handleLoadLayout = useCallback((sectionData) => {
    const nonce = Date.now();
    setSections(
      sectionData.map((s) => ({
        ...s,
        id: `${s.id || 'section'}-${nonce}`,
        columns: (s.columns || []).map((c, i) => ({
          ...c,
          id: `${s.id || 'section'}-${nonce}-col-${i}`,
        })),
      }))
    );
    setActiveColumn(null);
  }, []);

  const activeLabel = activeColumn
    ? (() => {
        const sec = sections.find((s) => s.id === activeColumn.sectionId);
        return sec ? `${sec.label}, Col ${activeColumn.colIndex + 1}` : null;
      })()
    : null;

  const isFlexTarget = activeColumn
    ? sections.find((s) => s.id === activeColumn.sectionId)?.templateId === 'flex'
    : false;

  return (
    <>
      <header className="app-header">
        <h1>GridStack Playground</h1>
        <span className="subtitle">
          Interactive dashboard builder &mdash; configure options, add widgets, and observe
          behavior in real-time
        </span>
        <div className="mode-toggle-wrapper">
          <button
            className={`mode-toggle-btn${mode === 'builder' ? ' active' : ''}`}
            onClick={() => setMode('builder')}
          >
            Builder
          </button>
          <button
            className={`mode-toggle-btn${mode === 'preview' ? ' active' : ''}`}
            onClick={() => setMode('preview')}
          >
            Preview
          </button>
        </div>
      </header>

      <div className="main-layout">
        {!isPreview && (
          <aside className="sidebar">
            <ScenariosPanel onLoad={(sections) => gridRef.current?.load(sections)} />
            <SectionTemplates onAddSection={handleAddSection} />
            <WidgetLibrary />
            <GridOptionsPanel options={gridOptions} onChange={setGridOptions} />
            <WhitespacePanel
              noDataStrategy={noDataStrategy}
              onChangeNoDataStrategy={handleUpdateNoDataStrategy}
            />
            <AddWidgetPanel onAdd={handleAddWidget} activeLabel={activeLabel} isFlex={isFlexTarget} />
            {selectedWidgetId && (
              <SelectedWidgetPanel
                widgetId={selectedWidgetId}
                gridRef={gridRef}
                onDeselect={() => setSelectedWidgetId(null)}
                onDelete={(id) => {
                  gridRef.current?.removeWidget(id);
                  setSelectedWidgetId(null);
                }}
              />
            )}
            <ActionsPanel gridRef={gridRef} />
          </aside>
        )}

        <div className="center-area">
          <div className="grid-container">
            <GridDashboard
              ref={gridRef}
              sections={sections}
              gridOptions={gridOptions}
              sectionOverrides={sectionOverrides}
              onUpdateSectionOptions={handleUpdateSectionOptions}
              onEvent={handleEvent}
              selectedWidgetId={isPreview ? null : selectedWidgetId}
              onSelectWidget={handleSelectWidget}
              activeColumn={activeColumn}
              onActiveColumnChange={handleActiveColumnChange}
              onRemoveSection={handleRemoveSection}
              onMoveSection={handleMoveSection}
              onLoadLayout={handleLoadLayout}
              onUpdateSectionLabel={handleUpdateSectionLabel}
              onUpdateSectionBackground={handleUpdateSectionBackground}
              mode={mode}
              noDataStrategy={noDataStrategy}
              onUpdateColumnHeightStrategy={handleUpdateColumnHeightStrategy}
            />
          </div>
          {!isPreview && <EventLog events={events} onClear={handleClearEvents} />}
        </div>
      </div>
    </>
  );
}
