import { useEffect, useRef, useState } from 'react';
import { gsap, isTouch } from '../lib/gsap.js';

/* A soft ring that follows the mouse. Over any element with data-cursor="Text"
   it grows and shows that text. Hidden on touch screens. */
export default function Cursor() {
  const ring = useRef(null);
  const dot = useRef(null);
  const [label, setLabel] = useState('');

  useEffect(() => {
    if (isTouch()) return undefined;
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.5, ease: 'power3' });
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.5, ease: 'power3' });
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.1 });
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.1 });
    const move = (e) => {
      rx(e.clientX);
      ry(e.clientY);
      dx(e.clientX);
      dy(e.clientY);
      const t = e.target.closest?.('[data-cursor]');
      setLabel(t ? t.getAttribute('data-cursor') : '');
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, []);

  if (typeof window !== 'undefined' && isTouch()) return null;
  return (
    <>
      <div
        ref={ring}
        aria-hidden="true"
        className={`pointer-events-none fixed left-0 top-0 z-[90] flex items-center justify-center rounded-full border border-bone/50 mix-blend-difference transition-[width,height,margin,background-color] duration-500 ease-luxe ${
          label ? '-ml-11 -mt-11 h-[88px] w-[88px] bg-bone' : '-ml-5 -mt-5 h-10 w-10'
        }`}
      >
        <span className={`text-[10px] font-medium uppercase tracking-[0.18em] text-ink transition-opacity duration-300 ${label ? 'opacity-100' : 'opacity-0'}`}>{label}</span>
      </div>
      <div ref={dot} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[90] -ml-[3px] -mt-[3px] h-1.5 w-1.5 rounded-full bg-bone mix-blend-difference" />
    </>
  );
}
