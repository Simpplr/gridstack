import { useState } from 'react';
import { HelpTip } from './HelpTip';

const SECTION_TEMPLATES = [
  {
    id: '1-col',
    label: '1 column',
    desc: '100%',
    preview: { cols: [1] },
    widgets: [{ x: 0, y: 0, w: 12, h: 2 }],
  },
  {
    id: '2-col-50-50',
    label: '2 columns',
    desc: '50% / 50%',
    preview: { cols: [1, 1] },
    widgets: [
      { x: 0, y: 0, w: 6, h: 2 },
      { x: 6, y: 0, w: 6, h: 2 },
    ],
  },
  {
    id: '2-col-66-33',
    label: '2 columns',
    desc: '66% / 33%',
    preview: { cols: [2, 1] },
    widgets: [
      { x: 0, y: 0, w: 8, h: 2 },
      { x: 8, y: 0, w: 4, h: 2 },
    ],
  },
  {
    id: '2-col-33-66',
    label: '2 columns',
    desc: '33% / 66%',
    preview: { cols: [1, 2] },
    widgets: [
      { x: 0, y: 0, w: 4, h: 2 },
      { x: 4, y: 0, w: 8, h: 2 },
    ],
  },
  {
    id: '2-col-60-40',
    label: '2 columns',
    desc: '60% / 40%',
    preview: { cols: [3, 2] },
    widgets: [
      { x: 0, y: 0, w: 7, h: 2 },
      { x: 7, y: 0, w: 5, h: 2 },
    ],
  },
  {
    id: '2-col-40-60',
    label: '2 columns',
    desc: '40% / 60%',
    preview: { cols: [2, 3] },
    widgets: [
      { x: 0, y: 0, w: 5, h: 2 },
      { x: 5, y: 0, w: 7, h: 2 },
    ],
  },
  {
    id: '2-col-66n-33',
    label: '2 columns',
    desc: '66% nested / 33%',
    preview: { cols: [2, 1], nested: 0 },
    widgets: [
      { x: 0, y: 0, w: 4, h: 1 },
      { x: 4, y: 0, w: 4, h: 1 },
      { x: 0, y: 1, w: 4, h: 1 },
      { x: 4, y: 1, w: 4, h: 1 },
      { x: 8, y: 0, w: 4, h: 2 },
    ],
  },
  {
    id: '2-col-33-66n',
    label: '2 columns',
    desc: '33% / 66% nested',
    preview: { cols: [1, 2], nested: 1 },
    widgets: [
      { x: 0, y: 0, w: 4, h: 2 },
      { x: 4, y: 0, w: 4, h: 1 },
      { x: 8, y: 0, w: 4, h: 1 },
      { x: 4, y: 1, w: 4, h: 1 },
      { x: 8, y: 1, w: 4, h: 1 },
    ],
  },
  {
    id: '3-col',
    label: '3 columns',
    desc: '33% / 33% / 33%',
    preview: { cols: [1, 1, 1] },
    widgets: [
      { x: 0, y: 0, w: 4, h: 2 },
      { x: 4, y: 0, w: 4, h: 2 },
      { x: 8, y: 0, w: 4, h: 2 },
    ],
  },
];

function SectionPreview({ preview }) {
  const { cols, nested } = preview;

  return (
    <div className="section-preview-box">
      {cols.map((flex, i) => (
        <div key={i} className="section-preview-col" style={{ flex }}>
          {nested === i && (
            <div className="section-preview-nested">
              <div className="section-preview-sub" />
              <div className="section-preview-sub" />
              <div className="section-preview-sub" />
              <div className="section-preview-sub" />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default function SectionTemplates({ onAddSection }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="panel-section">
      <div className="panel-header" onClick={() => setCollapsed(!collapsed)}>
        <span>
          Section Templates
          <HelpTip text="Pre-defined layout templates for dashboard sections. Click a template to add a new row of widgets with the specified column arrangement. Sections are placed below existing content." />
        </span>
        <span className={`chevron ${collapsed ? 'collapsed' : ''}`}>&#9660;</span>
      </div>
      <div className={`panel-body ${collapsed ? 'collapsed' : ''}`}>
        <div className="section-templates-grid">
          {SECTION_TEMPLATES.map((t) => (
            <div
              key={t.id}
              className="section-template-card"
              onClick={() => onAddSection(t.widgets)}
              title={`Add ${t.label} (${t.desc})`}
            >
              <SectionPreview preview={t.preview} />
              <div className="section-template-label">{t.label}</div>
              <div className="section-template-desc">{t.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
