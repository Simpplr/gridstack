import { useState, useRef, useCallback } from 'react';

export function HelpTip({ text }) {
  const [style, setStyle] = useState(null);
  const [arrowStyle, setArrowStyle] = useState(null);
  const iconRef = useRef(null);

  const show = useCallback(() => {
    const el = iconRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const tipWidth = 260;
    const pad = 10;

    const spaceRight = window.innerWidth - rect.right;
    const spaceBelow = window.innerHeight - rect.bottom;

    if (spaceRight > tipWidth + pad) {
      setStyle({
        position: 'fixed',
        left: rect.right + 8,
        top: rect.top + rect.height / 2,
        transform: 'translateY(-50%)',
        width: tipWidth,
      });
      setArrowStyle({ type: 'left' });
    } else if (spaceBelow > 100) {
      setStyle({
        position: 'fixed',
        left: rect.left + rect.width / 2,
        top: rect.bottom + 8,
        transform: 'translateX(-50%)',
        width: tipWidth,
      });
      setArrowStyle({ type: 'top' });
    } else {
      setStyle({
        position: 'fixed',
        left: rect.left + rect.width / 2,
        top: rect.top - 8,
        transform: 'translateX(-50%) translateY(-100%)',
        width: tipWidth,
      });
      setArrowStyle({ type: 'bottom' });
    }
  }, []);

  const hide = useCallback(() => {
    setStyle(null);
    setArrowStyle(null);
  }, []);

  return (
    <span
      className="help-tip"
      ref={iconRef}
      onMouseEnter={show}
      onMouseLeave={hide}
      aria-label={text}
    >
      ?
      {style && (
        <span className={`help-tip-content arrow-${arrowStyle?.type}`} style={style}>
          {text}
        </span>
      )}
    </span>
  );
}

export function OptionLabel({ label, help }) {
  return (
    <label>
      {label}
      {help && <HelpTip text={help} />}
    </label>
  );
}

export function InputGroupLabel({ label, help }) {
  return (
    <label>
      {label}
      {help && <HelpTip text={help} />}
    </label>
  );
}
