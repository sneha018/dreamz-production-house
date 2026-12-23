import { useEffect, useLayoutEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '../lib/gsap.js';

/* Opening titles: the name rises letter by letter, a counter runs,
   then the screen splits open like a theatre curtain. */
export default function Loader({ onDone }) {
  const root = useRef(null);
  const num = useRef(null);

  useEffect(() => {
    window.__lenis?.stop();
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, []);

  useLayoutEffect(() => {
    const fast = prefersReducedMotion();
    const ctx = gsap.context(() => {
      const count = { v: 0 };
      gsap
        .timeline({ onComplete: onDone })
        .from('.ld-ch', { yPercent: 110, duration: fast ? 0.01 : 1.1, stagger: 0.06, ease: 'expo.out' })
        .from('.ld-sub', { opacity: 0, y: 10, duration: 0.6 }, '-=0.6')
        .to(count, {
          v: 100,
          duration: fast ? 0.1 : 1.6,
          ease: 'power2.inOut',
          onUpdate: () => {
            if (num.current) num.current.textContent = String(Math.round(count.v)).padStart(3, '0');
          },
        }, 0.2)
        .to('.ld-bar', { scaleX: 1, duration: fast ? 0.1 : 1.6, ease: 'power2.inOut' }, 0.2)
        .to('.ld-core', { opacity: 0, y: -20, duration: 0.5, ease: 'power2.in' })
        .to('.ld-top', { yPercent: -100, duration: 1.1, ease: 'expo.inOut' }, '-=0.1')
        .to('.ld-bot', { yPercent: 100, duration: 1.1, ease: 'expo.inOut' }, '<');
    }, root);
    return () => ctx.revert();
  }, [onDone]);

  return (
    <div ref={root} className="fixed inset-0 z-[100]" aria-hidden="true">
      <div className="ld-top absolute inset-x-0 top-0 h-[50.5%] bg-ink" />
      <div className="ld-bot absolute inset-x-0 bottom-0 h-[50.5%] bg-ink">
        <div className="ld-bar absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-bone/60" />
      </div>
      <div className="ld-core absolute inset-0 flex flex-col items-center justify-center">
        <div className="flex font-display text-[18vw] leading-[0.9] tracking-[-0.03em] sm:text-[12vw] lg:text-[9rem]">
          {'Dreamz'.split('').map((c, i) => (
            <span key={i} className="block overflow-hidden">
              <span className={`ld-ch block ${i === 0 ? '' : 'italic'}`}>{c}</span>
            </span>
          ))}
        </div>
        <p className="ld-sub mt-5 text-[11px] uppercase tracking-luxe text-mute">Production House</p>
        <div className="absolute bottom-8 left-5 right-5 flex items-end justify-between text-[11px] uppercase tracking-[0.2em] text-mute sm:left-10 sm:right-10">
          <span>New Delhi · Est. 2015</span>
          <span ref={num} className="font-display text-4xl tracking-normal text-bone sm:text-5xl">000</span>
        </div>
      </div>
    </div>
  );
}
