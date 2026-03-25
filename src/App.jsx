import { useState, useRef, useCallback } from 'react';
import GridDashboard from './components/GridDashboard';
import GridOptionsPanel from './components/GridOptionsPanel';
import AddWidgetPanel from './components/AddWidgetPanel';
import ActionsPanel from './components/ActionsPanel';
import WidgetLibrary from './components/WidgetLibrary';
import SectionTemplates from './components/SectionTemplates';
import EventLog from './components/EventLog';
import SelectedWidgetPanel from './components/SelectedWidgetPanel';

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
};

export default function App() {
  const [gridOptions, setGridOptions] = useState(INITIAL_OPTIONS);
  const [events, setEvents] = useState([]);
  const [selectedWidgetId, setSelectedWidgetId] = useState(null);
  const gridRef = useRef(null);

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

  const handleAddSection = useCallback((widgets) => {
    gridRef.current?.addSection(widgets);
  }, []);

  const handleSelectWidget = useCallback((id) => {
    setSelectedWidgetId((prev) => (prev === id ? null : id));
  }, []);

  return (
    <>
      <header className="app-header">
        <h1>GridStack Playground</h1>
        <span className="subtitle">Interactive dashboard builder &mdash; configure options, add widgets, and observe behavior in real-time</span>
      </header>

      <div className="main-layout">
        <aside className="sidebar">
          <SectionTemplates onAddSection={handleAddSection} />
          <WidgetLibrary />
          <GridOptionsPanel options={gridOptions} onChange={setGridOptions} />
          <AddWidgetPanel onAdd={handleAddWidget} />
          {selectedWidgetId && (
            <SelectedWidgetPanel
              widgetId={selectedWidgetId}
              gridRef={gridRef}
              onDeselect={() => setSelectedWidgetId(null)}
            />
          )}
          <ActionsPanel gridRef={gridRef} />
        </aside>

        <div className="center-area">
          <div className="grid-container">
            <GridDashboard
              ref={gridRef}
              gridOptions={gridOptions}
              onEvent={handleEvent}
              selectedWidgetId={selectedWidgetId}
              onSelectWidget={handleSelectWidget}
            />
          </div>
          <EventLog events={events} onClear={handleClearEvents} />
        </div>
      </div>
    </>
  );
}
