import { useState } from 'react';
import { HelpTip } from './HelpTip';

const SECTION_TEMPLATES = [
  {
    id: 'flex',
    label: 'Flex Layout',
    desc: 'Free-flow, variable widths',
    preview: { flex: true },
    columns: [{ width: 12, initialWidgets: [] }],
  },
  {
    id: '1-col',
    label: '1 column',
    desc: '100%',
    preview: { cols: [1] },
    columns: [{ width: 12, initialWidgets: [] }],
  },
  {
    id: '2-col-50-50',
    label: '2 columns',
    desc: '50% / 50%',
    preview: { cols: [1, 1] },
    columns: [
      { width: 6, initialWidgets: [] },
      { width: 6, initialWidgets: [] },
    ],
  },
  {
    id: '2-col-66-33',
    label: '2 columns',
    desc: '66% / 33%',
    preview: { cols: [2, 1] },
    columns: [
      { width: 8, initialWidgets: [] },
      { width: 4, initialWidgets: [] },
    ],
  },
  {
    id: '2-col-33-66',
    label: '2 columns',
    desc: '33% / 66%',
    preview: { cols: [1, 2] },
    columns: [
      { width: 4, initialWidgets: [] },
      { width: 8, initialWidgets: [] },
    ],
  },
  {
    id: '2-col-60-40',
    label: '2 columns',
    desc: '60% / 40%',
    preview: { cols: [3, 2] },
    columns: [
      { width: 7, initialWidgets: [] },
      { width: 5, initialWidgets: [] },
    ],
  },
  {
    id: '2-col-40-60',
    label: '2 columns',
    desc: '40% / 60%',
    preview: { cols: [2, 3] },
    columns: [
      { width: 5, initialWidgets: [] },
      { width: 7, initialWidgets: [] },
    ],
  },
  {
    id: '2-col-66n-33',
    label: '2 columns',
    desc: '66% nested / 33%',
    preview: { cols: [2, 1], nested: 0 },
    columns: [
      { width: 8, initialWidgets: [] },
      { width: 4, initialWidgets: [] },
    ],
  },
  {
    id: '2-col-33-66n',
    label: '2 columns',
    desc: '33% / 66% nested',
    preview: { cols: [1, 2], nested: 1 },
    columns: [
      { width: 4, initialWidgets: [] },
      { width: 8, initialWidgets: [] },
    ],
  },
  {
    id: '3-col',
    label: '3 columns',
    desc: '33% / 33% / 33%',
    preview: { cols: [1, 1, 1] },
    columns: [
      { width: 4, initialWidgets: [] },
      { width: 4, initialWidgets: [] },
      { width: 4, initialWidgets: [] },
    ],
  },
];

function SectionPreview({ preview }) {
  if (preview.flex) {
    return (
      <div className="section-preview-box section-preview-flex">
        <div className="section-preview-flex-row">
          <div className="section-preview-flex-tile" style={{ flex: 2 }} />
          <div className="section-preview-flex-tile" style={{ flex: 1 }} />
        </div>
        <div className="section-preview-flex-row">
          <div className="section-preview-flex-tile" style={{ flex: 1 }} />
          <div className="section-preview-flex-tile" style={{ flex: 2 }} />
        </div>
      </div>
    );
  }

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
          <HelpTip text="Pre-defined layout templates for dashboard sections. Click a template to add a new section below existing content. Each column in a section is an independent grid -- widgets cannot move between sections." />
        </span>
        <span className={`chevron ${collapsed ? 'collapsed' : ''}`}>&#9660;</span>
      </div>
      <div className={`panel-body ${collapsed ? 'collapsed' : ''}`}>
        <div className="section-templates-grid">
          {SECTION_TEMPLATES.map((t) => (
            <div
              key={t.id}
              className="section-template-card"
              onClick={() => onAddSection(t)}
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
