import { useEffect, useRef } from 'react';

function formatTime(date) {
  return date.toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }) + '.' + String(date.getMilliseconds()).padStart(3, '0');
}

function formatItems(items) {
  if (!items || !items.length) return '';
  return items
    .map((n) => {
      if (!n) return '?';
      if (n.detail) return n.detail;
      return `${n.id || '?'} (${n.x},${n.y} ${n.w}x${n.h})`;
    })
    .join(', ');
}

export default function EventLog({ events, onClear }) {
  const bodyRef = useRef(null);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [events]);

  return (
    <div className="event-log">
      <div className="event-log-header">
        <h3>Event Log ({events.length})</h3>
        <button className="btn btn-sm" onClick={onClear}>
          Clear
        </button>
      </div>
      <div className="event-log-body" ref={bodyRef}>
        {events.length === 0 && (
          <div style={{ padding: '8px 14px', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
            Events will appear here as you interact with the grid...
          </div>
        )}
        {events.map((e, i) => (
          <div key={i} className="log-entry">
            <span className="log-time">{formatTime(e.time)}</span>
            <span className={`log-event event-${e.name}`}>{e.name}</span>
            <span className="log-detail">{formatItems(e.items)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
