import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

const FOCUSABLE = 'button:not([disabled]),input:not([disabled]),select,textarea,a[href]';

// Dark backdrop plus a panel. Closes on Escape or backdrop click and keeps Tab inside.
function Overlay({ className, labelledBy, label, role = 'dialog', onClose, children, style }) {
  const ref = useRef(null);
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });

  useEffect(() => {
    const before = document.activeElement;
    const panel = ref.current;
    (panel.querySelector('[data-autofocus]') || panel.querySelector(FOCUSABLE))?.focus();

    const onKey = (e) => {
      if (e.key === 'Escape') close.current();
      if (e.key !== 'Tab') return;
      const items = [...panel.querySelectorAll(FOCUSABLE)];
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      before?.focus?.();
    };
  }, []);

  return createPortal(
    <>
      <div className="scrim" onClick={onClose} />
      <div ref={ref} className={className} style={style} role={role} aria-modal="true" aria-labelledby={labelledBy} aria-label={label}>
        {children}
      </div>
    </>,
    document.body,
  );
}

export default Overlay;
