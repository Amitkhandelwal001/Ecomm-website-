import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

// A button that opens a small popup menu next to itself.
// trigger(props) draws the button; children(close) draws the menu items.
function Menu({ trigger, children, width = 220 }) {
  const [pos, setPos] = useState(null);
  const [anchor, setAnchor] = useState(null);
  const popup = useRef(null);
  const close = () => setPos(null);

  const toggle = (e) => {
    if (pos) return close();
    const r = e.currentTarget.getBoundingClientRect();
    const up = r.bottom + 260 > window.innerHeight && r.top > 260;
    setAnchor(e.currentTarget);
    setPos({
      left: Math.max(8, Math.min(r.left, window.innerWidth - width - 8)),
      ...(up ? { bottom: window.innerHeight - r.top + 4 } : { top: r.bottom + 4 }),
    });
  };

  useEffect(() => {
    if (!pos) return;
    popup.current.querySelector('.mi, .btn')?.focus();
    const onDown = (e) => {
      if (!popup.current?.contains(e.target) && !anchor?.contains(e.target)) setPos(null);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') { setPos(null); anchor?.focus(); }
    };
    const onScroll = (e) => { if (!popup.current?.contains(e.target)) setPos(null); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, true);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [pos, anchor]);

  return (
    <>
      {trigger({ onClick: toggle, 'aria-haspopup': 'menu', 'aria-expanded': !!pos })}
      {pos && createPortal(
        <div ref={popup} className="menu-pop" role="menu" style={{ width, maxHeight: '70vh', overflow: 'auto', ...pos }}>
          {children(close)}
        </div>,
        document.body,
      )}
    </>
  );
}

export default Menu;
