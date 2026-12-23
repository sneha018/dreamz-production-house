import { useLayoutEffect, useRef } from 'react';
import { WORKS } from '../data/content.js';
import { gsap, prefersReducedMotion } from '../lib/gsap.js';
import SplitLines from './ui/SplitLines.jsx';

/* Featured works as a film strip.
   Desktop: the section holds still and the strip slides sideways as you scroll,
   each frame turning slightly as it passes. Phones: swipe sideways. */
export default function FeaturedWorks() {
  const root = useRef(null);
  const track = useRef(null);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        const distance = () => track.current.scrollWidth - window.innerWidth;
        const tween = gsap.to(track.current, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: () => `+=${distance()}`,
            scrub: 1,
            pin: true,
            invalidateOnRefresh: true,
          },
        });
        gsap.to('.fw-progress', {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: () => `+=${distance()}`, scrub: true },
        });
        gsap.utils.toArray('.fw-card img', root.current).forEach((img) => {
          gsap.fromTo(img, { xPercent: -8 }, {
            xPercent: 8,
            ease: 'none',
            scrollTrigger: { trigger: img.parentElement, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
          });
        });
      });
      gsap.from('.fw-card', {
        y: 90,
        opacity: 0,
        duration: 1.4,
        stagger: 0.08,
        ease: 'expo.out',
        scrollTrigger: { trigger: root.current, start: 'top 70%' },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="shows" className="relative z-10 overflow-hidden bg-coal py-24 lg:flex lg:h-[100svh] lg:items-center lg:py-0" aria-labelledby="shows-title">
      <div ref={track} className="flex items-center gap-5 overflow-x-auto px-5 [scrollbar-width:none] sm:px-8 lg:w-max lg:gap-8 lg:overflow-visible lg:px-14 [&::-webkit-scrollbar]:hidden">
        {/* title panel */}
        <div className="w-[78vw] shrink-0 sm:w-[46vw] lg:w-[30vw] lg:pr-6">
          <p className="eyebrow" data-fade="">Featured Works</p>
          <SplitLines id="shows-title" className="h-section mt-6" lines={['Shows that', <em key="e">own the night.</em>]} />
          <p className="mt-6 max-w-xs text-[15px] leading-7 text-mute" data-fade="">
            Pageants, runways, films and campaigns from the Dreamz stage.
          </p>
          <p className="mt-10 hidden items-center gap-3 text-[11px] uppercase tracking-[0.24em] text-mute lg:flex">
            Scroll <span className="h-px w-10 bg-mute" /> →
          </p>
        </div>

        {WORKS.map((w, i) => (
          <article
            key={w.title}
            className={`fw-card group relative shrink-0 snap-start overflow-hidden rounded-[20px] bg-smoke ${
              w.size === 'wide' ? 'aspect-[4/3] w-[86vw] sm:w-[60vw] lg:aspect-auto lg:h-[56vh] lg:w-[44vw]' : 'aspect-[3/4] w-[70vw] sm:w-[42vw] lg:aspect-auto lg:h-[68vh] lg:w-[26vw]'
            } ${i % 2 ? 'lg:mt-20' : 'lg:-mt-12'}`}
            data-cursor="View"
          >
            <img src={w.img} alt={w.title} loading="lazy" className="absolute inset-0 h-full w-[116%] max-w-none object-cover lg:-left-[8%]" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/10 to-transparent" />
            <span className="absolute left-5 top-5 rounded-full border border-bone/25 bg-ink/40 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] backdrop-blur">{w.type}</span>
            <span className="absolute right-5 top-5 font-display text-sm italic text-bone/70">{String(i + 1).padStart(2, '0')}</span>
            <div className="absolute inset-x-5 bottom-5">
              <p className="text-[11px] uppercase tracking-[0.22em] text-mute">{w.meta}</p>
              <h3 className="mt-2 font-display text-[1.4rem] leading-[1.1] sm:text-2xl">{w.title}</h3>
              <span className="mt-4 block h-px origin-left scale-x-0 bg-bone transition-transform duration-700 ease-luxe group-hover:scale-x-100" />
            </div>
          </article>
        ))}
        <div className="w-4 shrink-0 lg:w-[6vw]" aria-hidden="true" />
      </div>

      <div className="absolute inset-x-14 bottom-10 hidden h-px bg-smoke lg:block" aria-hidden="true">
        <div className="fw-progress h-full origin-left scale-x-0 bg-bone" />
      </div>
    </section>
  );
}
