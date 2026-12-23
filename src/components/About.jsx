import { useLayoutEffect, useRef } from 'react';
import { IMG, STATS, BRAND } from '../data/content.js';
import { gsap, prefersReducedMotion } from '../lib/gsap.js';

const STATEMENT =
  'Dreamz Production House brings fashion, film and live entertainment under one roof. From a beauty academy in Dubai to national pageants, runway shows and feature films, we build the stage, find the faces and tell the story.';

/* Editorial introduction. The statement lights up word by word as you scroll,
   three photos sit in layers that move at different speeds, and the numbers count up. */
export default function About() {
  const root = useRef(null);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.ab-word',
        { opacity: 0.15 },
        { opacity: 1, stagger: 0.08, ease: 'none', scrollTrigger: { trigger: '.ab-statement', start: 'top 80%', end: 'bottom 40%', scrub: true } }
      );
      gsap.utils.toArray('[data-speed]', root.current).forEach((el) => {
        const s = parseFloat(el.dataset.speed);
        gsap.fromTo(el, { yPercent: s * -50 }, { yPercent: s * 50, ease: 'none', scrollTrigger: { trigger: '.ab-art', start: 'top bottom', end: 'bottom top', scrub: true } });
      });
      gsap.from('.ab-photo', {
        clipPath: 'inset(100% 0% 0% 0%)',
        duration: 1.6,
        stagger: 0.18,
        ease: 'expo.inOut',
        scrollTrigger: { trigger: '.ab-art', start: 'top 80%' },
      });
      gsap.utils.toArray('.ab-count', root.current).forEach((el) => {
        const end = Number(el.dataset.value);
        const o = { v: 0 };
        gsap.to(o, {
          v: end,
          duration: 2.2,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 90%' },
          onUpdate: () => {
            el.textContent = Math.round(o.v).toLocaleString('en-IN');
          },
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="about" className="theme-light relative z-10 rounded-t-[28px] bg-ink pb-24 pt-24 sm:rounded-t-[44px] sm:pb-32 sm:pt-32" aria-labelledby="about-title">
      <div className="container-luxe">
        <div className="grid gap-10 lg:grid-cols-[220px_1fr]">
          <p className="eyebrow" data-fade="">About Dreamz</p>
          <div>
            <h2 id="about-title" className="sr-only">About Dreamz Production House</h2>
            <p className="ab-statement font-display text-[1.45rem] leading-[1.3] tracking-[-0.01em] sm:text-[1.9rem] lg:text-[2.4rem]">
              {STATEMENT.split(' ').map((w, i) => (
                <span key={i} className="ab-word">{w} </span>
              ))}
            </p>
            <p className="mt-8 max-w-xl text-[15px] leading-7 text-mute sm:text-base" data-fade="">
              Founded in {BRAND.city} in {BRAND.since}, our team works across seven divisions, so a campaign, a show or a film can go from idea to launch with one partner.
            </p>
          </div>
        </div>

        {/* layered photos */}
        <div className="ab-art relative mt-20 grid grid-cols-12 gap-4 sm:mt-28">
          <div className="col-span-7 sm:col-span-6 lg:col-span-5 lg:col-start-2" data-speed="-0.15">
            <div className="ab-photo group relative aspect-[3/4] overflow-hidden rounded-[18px]" data-cursor="View">
              <img src={IMG.runwayWhite} alt="Model in a white gown on the runway" loading="lazy" className="h-full w-full object-cover transition-transform duration-1000 ease-luxe group-hover:scale-105" />
            </div>
          </div>
          <div className="col-span-5 mt-24 sm:col-span-4 sm:mt-40 lg:col-span-3" data-speed="0.25">
            <div className="ab-photo group relative aspect-[3/4] overflow-hidden rounded-[18px]" data-cursor="View">
              <img src={IMG.makeupArtist} alt="Makeup artist at work" loading="lazy" className="h-full w-full object-cover transition-transform duration-1000 ease-luxe group-hover:scale-105" />
            </div>
            <p className="mt-4 text-[11px] uppercase tracking-[0.24em] text-mute">Backstage · Dubai Beauty School</p>
          </div>
          <div className="relative col-span-12 mt-4 sm:col-span-2 sm:mt-10 lg:col-span-3" data-speed="0.05">
            <div className="ab-photo relative aspect-[4/5] overflow-hidden rounded-[18px] sm:aspect-[3/5]">
              <img src={IMG.cinemaCamera} alt="Cinema camera on set" loading="lazy" className="h-full w-full object-cover" />
            </div>
            <span className="pointer-events-none absolute -inset-3 rounded-[24px] border border-bone/15" aria-hidden="true" />
          </div>
        </div>

        {/* numbers */}
        <dl className="mt-24 grid grid-cols-2 gap-px overflow-hidden rounded-[20px] border border-smoke bg-smoke lg:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="group relative flex flex-col bg-ink p-6 sm:p-9" data-fade="">
              <dt className="order-2 mt-3 text-[11px] uppercase tracking-[0.24em] text-mute">{s.label}</dt>
              <dd className="font-display text-4xl tracking-[-0.02em] sm:text-5xl">
                <span className="ab-count" data-value={s.value}>{s.value.toLocaleString('en-IN')}</span>
                <span className="text-mute">{s.suffix}</span>
              </dd>
              <span className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-bone transition-transform duration-700 ease-luxe group-hover:scale-x-100" aria-hidden="true" />
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
