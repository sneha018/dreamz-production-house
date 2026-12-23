import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { IMG } from '../data/content.js';
import { gsap, prefersReducedMotion } from '../lib/gsap.js';
import SplitLines from './ui/SplitLines.jsx';

const PHOTOS = [
  { src: IMG.runwayWhite, t: 'Runway', r: 'aspect-[3/4]' },
  { src: IMG.makeupArtist, t: 'Beauty academy', r: 'aspect-square' },
  { src: IMG.stage, t: 'Live stage', r: 'aspect-[4/5]' },
  { src: IMG.portraitMono, t: 'Casting', r: 'aspect-[3/4]' },
  { src: IMG.filmmaker, t: 'On set', r: 'aspect-[4/3]' },
  { src: IMG.tiara, t: 'Pageant', r: 'aspect-[3/4]' },
  { src: IMG.runwayBackstage, t: 'Backstage', r: 'aspect-[4/5]' },
  { src: IMG.studioLights, t: 'Studio', r: 'aspect-square' },
  { src: IMG.editorial, t: 'Editorial', r: 'aspect-[3/4]' },
  { src: IMG.cinemaRig, t: 'Camera', r: 'aspect-[4/3]' },
  { src: IMG.portraitBlazer, t: 'Model', r: 'aspect-[3/4]' },
  { src: IMG.spotlight, t: 'Spotlight', r: 'aspect-[4/5]' },
];

function Tile({ p, onOpen }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(p.i)}
      className={`gl-item group relative block w-full overflow-hidden rounded-[16px] bg-coal ${p.r}`}
      data-cursor="Open"
      aria-label={`Open photo: ${p.t}`}
    >
      <img src={p.src} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-1000 ease-luxe group-hover:scale-[1.06]" />
      <span className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-between bg-gradient-to-t from-black/80 to-transparent p-4 text-left text-[11px] text-white uppercase tracking-[0.2em] transition-transform duration-700 ease-luxe group-hover:translate-y-0">
        {p.t}
        <span aria-hidden="true">↗</span>
      </span>
    </button>
  );
}

/* Gallery: three columns that drift at different speeds as you scroll,
   photos open full screen on click (arrow keys and Esc work). */
export default function Gallery() {
  const root = useRef(null);
  const [open, setOpen] = useState(-1);
  const cols = [0, 1, 2].map((c) => PHOTOS.map((p, i) => ({ ...p, i })).filter((_, i) => i % 3 === c));

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(min-width: 768px)', () => {
        gsap.fromTo('.gl-col-0', { yPercent: 6 }, { yPercent: -10, ease: 'none', scrollTrigger: { trigger: '.gl-grid', start: 'top bottom', end: 'bottom top', scrub: true } });
        gsap.fromTo('.gl-col-1', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.gl-grid', start: 'top bottom', end: 'bottom top', scrub: true } });
        gsap.fromTo('.gl-col-2', { yPercent: 10 }, { yPercent: -14, ease: 'none', scrollTrigger: { trigger: '.gl-grid', start: 'top bottom', end: 'bottom top', scrub: true } });
      });
      gsap.utils.toArray('.gl-item', root.current).filter((el) => el.offsetParent).forEach((el) => {
        gsap.from(el, { clipPath: 'inset(100% 0% 0% 0% round 16px)', scale: 1.08, duration: 1.5, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 92%' } });
        
      });
    }, root);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (open < 0) return undefined;
    window.__lenis?.stop();
    const key = (e) => {
      if (e.key === 'Escape') setOpen(-1);
      if (e.key === 'ArrowRight') setOpen((o) => (o + 1) % PHOTOS.length);
      if (e.key === 'ArrowLeft') setOpen((o) => (o - 1 + PHOTOS.length) % PHOTOS.length);
    };
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('keydown', key);
      window.__lenis?.start();
    };
  }, [open]);

  return (
    <section ref={root} id="gallery" className="theme-light relative z-10 overflow-hidden bg-ink py-24 sm:py-32" aria-labelledby="gallery-title">
      <div className="container-luxe">
        <div className="mb-14 grid items-end gap-8 sm:mb-20 lg:grid-cols-2">
          <div>
            <p className="eyebrow" data-fade="">Gallery</p>
            <SplitLines id="gallery-title" className="h-section mt-6" lines={['Frames from', <em key="e">the house.</em>]} />
          </div>
          <p className="max-w-sm text-[15px] leading-7 text-mute lg:justify-self-end" data-fade="">
            Runways, sets, rehearsals and the quiet minutes before the lights come up. Tap any frame to open it.
          </p>
        </div>

        {/* phones & tablets: two columns */}
        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:hidden">
          {[0, 1].map((c) => (
            <div key={c} className={`flex flex-col gap-3 sm:gap-5 ${c === 1 ? 'mt-10' : ''}`}>
              {PHOTOS.map((p, i) => ({ ...p, i })).filter((p) => p.i % 2 === c).map((p) => (
                <Tile key={p.i} p={p} onOpen={setOpen} />
              ))}
            </div>
          ))}
        </div>
        {/* desktop: three columns drifting at different speeds */}
        <div className="gl-grid hidden grid-cols-3 gap-5 md:grid">
          {cols.map((col, c) => (
            <div key={c} className={`gl-col-${c} flex flex-col gap-5 ${c === 1 ? 'mt-24' : ''}`}>
              {col.map((p) => <Tile key={p.i} p={p} onOpen={setOpen} />)}
            </div>
          ))}
        </div>
      </div>

      {open > -1 && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/95 p-4 sm:p-10" role="dialog" aria-modal="true" aria-label={PHOTOS[open].t} onClick={() => setOpen(-1)}>
          <figure key={open} className="flex max-h-full flex-col items-center animate-[glIn_.7s_cubic-bezier(.22,1,.36,1)]" onClick={(e) => e.stopPropagation()}>
            <img src={PHOTOS[open].src.replace('w=1600', 'w=2200')} alt={PHOTOS[open].t} className="max-h-[78vh] w-auto rounded-[12px] object-contain" />
            <figcaption className="mt-4 flex gap-4 text-[12px] uppercase tracking-[0.2em] text-mute">
              <span className="text-bone">{PHOTOS[open].t}</span>
              {String(open + 1).padStart(2, '0')} / {PHOTOS.length}
            </figcaption>
          </figure>
          <button type="button" onClick={() => setOpen(-1)} className="absolute right-5 top-5 flex h-12 w-12 items-center justify-center rounded-full border border-bone/30 hover:bg-bone hover:text-ink" aria-label="Close">✕</button>
          <button type="button" onClick={(e) => { e.stopPropagation(); setOpen((o) => (o - 1 + PHOTOS.length) % PHOTOS.length); }} className="absolute bottom-6 left-5 flex h-12 w-12 items-center justify-center rounded-full border border-bone/30 hover:bg-bone hover:text-ink sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2" aria-label="Previous photo">←</button>
          <button type="button" onClick={(e) => { e.stopPropagation(); setOpen((o) => (o + 1) % PHOTOS.length); }} className="absolute bottom-6 right-5 flex h-12 w-12 items-center justify-center rounded-full border border-bone/30 hover:bg-bone hover:text-ink sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2" aria-label="Next photo">→</button>
          <style>{'@keyframes glIn{from{opacity:0;transform:translateY(30px) scale(.97)}to{opacity:1;transform:none}}'}</style>
        </div>
      )}
    </section>
  );
}
