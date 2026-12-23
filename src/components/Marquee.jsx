import { useLayoutEffect, useRef } from 'react';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../lib/gsap.js';

/* A slow ribbon of words between sections. It leans with your scroll speed. */
export default function Marquee({ words, outline = false }) {
  const root = useRef(null);
  const row = [...words, ...words, ...words, ...words];

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      const skew = gsap.quickTo('.mq-inner', 'skewX', { duration: 0.6, ease: 'power3' });
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (s) => skew(gsap.utils.clamp(-12, 12, s.getVelocity() / -300)),
      });
      gsap.fromTo('.mq-inner', { xPercent: 5 }, { xPercent: -5, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={root} className="relative z-10 overflow-hidden border-y border-smoke bg-ink py-7 sm:py-9" aria-hidden="true">
      <div className="mq-inner">
        <div className="marquee-run flex w-max">
          {row.map((w, i) => (
            <span key={i} className="flex items-center gap-8 pr-8 font-display text-4xl italic leading-none sm:text-5xl lg:text-6xl">
              <span className={outline && i % 2 ? 'text-transparent' : ''} style={outline && i % 2 ? { WebkitTextStroke: '1px rgb(var(--c-bone) / 0.6)' } : undefined}>{w}</span>
              <span className="text-xl not-italic text-mute sm:text-2xl">✦</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
