import { useLayoutEffect, useRef } from 'react';
import { PROCESS } from '../data/content.js';
import { gsap, prefersReducedMotion } from '../lib/gsap.js';
import SplitLines from './ui/SplitLines.jsx';

/* Why Dreamz: four steps on a line that draws itself as you scroll;
   each step lights up when the line reaches it. */
export default function Process() {
  const root = useRef(null);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      const steps = gsap.utils.toArray('.pr-step', root.current);
      gsap.fromTo(
        '.pr-line',
        { scaleX: 0, scaleY: 0 },
        {
          scaleX: 1,
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.pr-steps',
            start: 'top 75%',
            end: 'bottom 55%',
            scrub: true,
            onUpdate: (s) => {
              steps.forEach((el, i) => el.classList.toggle('is-on', s.progress >= i / steps.length + 0.02));
            },
          },
        }
      );
      gsap.from(steps, { y: 50, opacity: 0, duration: 1.2, stagger: 0.12, ease: 'expo.out', scrollTrigger: { trigger: '.pr-steps', start: 'top 85%' } });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="process" className="relative z-10 bg-ink py-24 sm:py-32" aria-labelledby="process-title">
      <div className="container-luxe">
        <div className="mb-16 grid items-end gap-8 sm:mb-24 lg:grid-cols-2">
          <div>
            <p className="eyebrow" data-fade="">Why Dreamz</p>
            <SplitLines id="process-title" className="h-section mt-6" lines={['From idea', <em key="e">to spotlight.</em>]} />
          </div>
          <p className="max-w-sm text-[15px] leading-7 text-mute lg:justify-self-end" data-fade="">
            One team, one plan, every step in-house. That is how shows open on time and films reach the screen.
          </p>
        </div>

        <ol className="pr-steps relative grid gap-12 pl-10 md:grid-cols-4 md:gap-8 md:pl-0 md:pt-14">
          {/* the line: vertical on phones, horizontal from tablet */}
          <span className="absolute left-[7px] top-0 h-full w-px bg-smoke md:left-0 md:top-[7px] md:h-px md:w-full" aria-hidden="true" />
          <span className="pr-line absolute left-[7px] top-0 h-full w-px origin-top bg-bone md:left-0 md:top-[7px] md:h-px md:w-full md:origin-left" aria-hidden="true" />
          {PROCESS.map((p, i) => (
            <li key={p.title} className="pr-step group relative">
              <span className="pr-dot absolute -left-10 top-1 h-[15px] w-[15px] rounded-full border border-smoke bg-ink transition-all duration-500 md:-top-14 md:left-0" aria-hidden="true" />
              <span className="pr-num block font-display text-5xl italic leading-none text-transparent transition-colors duration-700" style={{ WebkitTextStroke: '1px rgb(var(--c-bone) / 0.35)' }}>
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-6 text-lg font-medium tracking-[0.02em]">{p.title}</h3>
              <p className="mt-3 max-w-[260px] text-[15px] leading-7 text-mute">{p.text}</p>
            </li>
          ))}
        </ol>
      </div>
      <style>{`
        .pr-step.is-on .pr-dot { background:rgb(var(--c-bone)); border-color:rgb(var(--c-bone)); box-shadow:0 0 0 6px rgb(var(--c-bone) / .08); }
        .pr-step.is-on .pr-num { color:rgb(var(--c-bone)); }
        @media (min-width: 768px) { .pr-line { transform-origin: left center; } }
      `}</style>
    </section>
  );
}
