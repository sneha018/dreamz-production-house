import { useLayoutEffect, useRef, useState } from 'react';
import { DIVISIONS } from '../data/content.js';
import { gsap, ScrollTrigger, scrollToId, prefersReducedMotion } from '../lib/gsap.js';
import SplitLines from './ui/SplitLines.jsx';

/* ask the contact form to pre-select a division, then scroll to it */
export const enquire = (id) => {
  window.dispatchEvent(new CustomEvent('dz:enquire', { detail: id }));
  scrollToId('contact');
};

const two = (n) => String(n).padStart(2, '0');

/* The seven divisions.
   Desktop: a list on the left; the photo stage on the right stays in view and changes
   as you scroll or hover. Phones: each division is its own block with its photo. */
export default function Divisions() {
  const root = useRef(null);
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        gsap.utils.toArray('.dv-item', root.current).forEach((el, i) => {
          ScrollTrigger.create({
            trigger: el,
            start: 'top 55%',
            end: 'bottom 55%',
            onToggle: (s) => s.isActive && setActive(i),
          });
        });
      });
      if (prefersReducedMotion()) return;
      gsap.from('.dv-stage', {
        clipPath: 'inset(20% 20% 20% 20% round 28px)',
        duration: 1.8,
        ease: 'expo.inOut',
        scrollTrigger: { trigger: '.dv-list', start: 'top 75%' },
      });
      gsap.utils.toArray('.dv-item', root.current).forEach((el) => {
        gsap.from(el, { y: 60, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="services" className="theme-light relative z-10 bg-ink py-24 sm:py-32" aria-labelledby="services-title">
      <div className="container-luxe">
        <div className="mb-16 flex flex-wrap items-end justify-between gap-8 border-b border-smoke pb-10 sm:mb-20">
          <div>
            <p className="eyebrow" data-fade="">Our Divisions</p>
            <SplitLines id="services-title" className="h-section mt-6" lines={['Seven stages.', <em key="e" className="text-gold-sheen">One house.</em>]} />
          </div>
          <p className="max-w-sm text-[15px] leading-7 text-mute" data-fade="">
            Each division has its own team and its own craft. Together they take a project from the first idea to the final frame.
          </p>
        </div>

        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:gap-20">
          {/* the list */}
          <ol className="dv-list" onMouseLeave={() => {}}>
            {DIVISIONS.map((d, i) => {
              const on = i === active;
              return (
                <li key={d.id} className="dv-item border-b border-smoke py-10 first:pt-0 lg:min-h-[44vh] lg:py-12" onMouseEnter={() => setActive(i)}>
                  {/* phone photo */}
                  <div className="relative mb-7 aspect-[4/5] overflow-hidden rounded-[18px] sm:aspect-[16/10] lg:hidden">
                    <img src={d.img} alt="" loading="lazy" className="h-full w-full object-cover" />
                    <span className="absolute left-4 top-4 rounded-full bg-black/50 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-white backdrop-blur">{d.kicker}</span>
                  </div>

                  <div className="flex items-baseline gap-5">
                    <span className={`text-[12px] tracking-[0.2em] transition-colors duration-500 ${on ? 'text-bone' : 'text-mute'}`}>{two(i + 1)}</span>
                    <h3
                      className={`font-display text-[1.9rem] leading-[1.05] tracking-[-0.015em] transition-all duration-700 ease-luxe sm:text-[2.4rem] lg:text-[2.9rem] ${
                        on ? 'translate-x-0 text-bone lg:italic' : 'text-bone lg:translate-x-0 lg:text-bone/25'
                      }`}
                    >
                      {d.title}
                    </h3>
                  </div>

                  <div className={`grid transition-[grid-template-rows,opacity] duration-700 ease-luxe lg:pl-11 ${on ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[1fr] opacity-100 lg:grid-rows-[0fr] lg:opacity-0'}`}>
                    <div className="overflow-hidden">
                      <p className="mt-6 max-w-md text-[15px] leading-7 text-bone/75 sm:text-base">{d.text}</p>
                      <ul className="mt-5 flex flex-wrap gap-2">
                        {d.tags.map((t) => (
                          <li key={t} className="rounded-full border border-smoke px-3.5 py-1.5 text-[11px] uppercase tracking-[0.14em] text-mute">{t}</li>
                        ))}
                      </ul>
                      <div className="mt-7 flex flex-wrap items-center gap-6 pb-1">
                        <a href={`/services/${d.id}`} className="group inline-flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.18em]">
                          View More
                          <span className="inline-block transition-transform duration-500 ease-luxe group-hover:translate-x-1">→</span>
                        </a>
                        <button type="button" onClick={() => enquire(d.id)} className="inline-flex min-h-[44px] items-center rounded-full border border-bone/30 px-5 text-[12px] font-medium uppercase tracking-[0.18em] transition-colors duration-500 hover:border-bone hover:bg-bone hover:text-ink">
                          Enquire
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          {/* the stage (desktop) */}
          <div className="hidden lg:block">
            <div className="dv-stage sticky top-[12vh] h-[76vh] overflow-hidden rounded-[24px] bg-coal" data-cursor="Explore">
              {DIVISIONS.map((d, i) => (
                <div
                  key={d.id}
                  className="absolute inset-0 transition-[clip-path] duration-[1100ms] ease-luxe"
                  style={{ clipPath: i === active ? 'inset(0% 0% 0% 0%)' : i < active ? 'inset(0% 0% 100% 0%)' : 'inset(100% 0% 0% 0%)', zIndex: i === active ? 2 : 1 }}
                  aria-hidden={i !== active}
                >
                  <img
                    src={d.img}
                    alt={d.title}
                    loading="lazy"
                    className={`h-full w-full object-cover transition-transform duration-[1600ms] ease-luxe ${i === active ? 'scale-100' : 'scale-125'}`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/5 to-black/25" />
                  {/* second photo, layered on top */}
                  <div
                    className={`absolute bottom-8 right-8 w-[34%] overflow-hidden rounded-[14px] border border-bone/20 shadow-2xl transition-all duration-[1200ms] ease-luxe ${
                      i === active ? 'translate-y-0 opacity-100 delay-300' : 'translate-y-16 opacity-0'
                    }`}
                  >
                    <img src={d.img2} alt="" loading="lazy" className="aspect-[3/4] w-full object-cover" />
                  </div>
                  <div className="absolute left-8 top-8 flex items-center gap-3 text-[11px] uppercase tracking-[0.24em] text-white/85">
                    <span className="h-px w-8 bg-white/60" />
                    {d.kicker}
                  </div>
                  <span
                    className="absolute bottom-4 left-7 font-display text-[6rem] italic leading-none text-transparent"
                    style={{ WebkitTextStroke: '1px rgba(255,255,255,0.55)' }}
                    aria-hidden="true"
                  >
                    {two(i + 1)}
                  </span>
                </div>
              ))}
              {/* progress */}
              <div className="absolute right-8 top-8 z-10 flex gap-1.5">
                {DIVISIONS.map((d, i) => (
                  <span key={d.id} className={`h-[2px] transition-all duration-500 ${i === active ? 'w-8 bg-white' : 'w-3 bg-white/40'}`} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
