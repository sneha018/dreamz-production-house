import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { HERO_SLIDES, BRAND, IMG } from '../data/content.js';
import { gsap, scrollToId, prefersReducedMotion, isTouch } from '../lib/gsap.js';
import Button from './ui/Button.jsx';

/* Spotlight hero.
   The photo sits in the dark; a soft spotlight follows the mouse (on phones it drifts by itself)
   and lights up the colour picture underneath. Scrolling opens the light to the full frame. */
export default function Hero({ ready }) {
  const root = useRef(null);
  const lit = useRef(null);
  const [slide, setSlide] = useState(0);
  const [reel, setReel] = useState(false);
  /* spotlight position (%) and radius (px), shared by the mouse, the intro and the scroll */
  const spot = useRef({ x: 62, y: 46, r: 0 });
  const paint = () => {
    const el = lit.current;
    if (!el) return;
    el.style.setProperty('--mx', `${spot.current.x}%`);
    el.style.setProperty('--my', `${spot.current.y}%`);
    el.style.setProperty('--r', `${spot.current.r}px`);
  };
  const size = () => Math.max(220, Math.min(window.innerWidth, window.innerHeight) * 0.42);

  /* photo reel */
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const id = setInterval(() => setSlide((s) => (s + 1) % HERO_SLIDES.length), 5500);
    return () => clearInterval(id);
  }, []);

  /* the spotlight */
  useEffect(() => {
    const el = lit.current;
    if (!el) return undefined;
    paint();
    if (prefersReducedMotion()) {
      spot.current.r = 3000;
      paint();
      return undefined;
    }
    const tweens = [];
    let move;
    if (isTouch()) {
      /* phones: the light drifts slowly on its own */
      tweens.push(gsap.to(spot.current, { keyframes: [{ x: 30, y: 38 }, { x: 70, y: 60 }, { x: 45, y: 30 }, { x: 62, y: 46 }], duration: 14, ease: 'sine.inOut', repeat: -1, onUpdate: paint }));
    } else {
      const xTo = gsap.quickTo(spot.current, 'x', { duration: 1.1, ease: 'power3', onUpdate: paint });
      const yTo = gsap.quickTo(spot.current, 'y', { duration: 1.1, ease: 'power3', onUpdate: paint });
      move = (e) => {
        const r = el.getBoundingClientRect();
        xTo(((e.clientX - r.left) / r.width) * 100);
        yTo(((e.clientY - r.top) / r.height) * 100);
      };
      window.addEventListener('pointermove', move);
    }
    return () => {
      tweens.forEach((t) => t.kill());
      if (move) window.removeEventListener('pointermove', move);
    };
  }, []);

  /* intro after the loader: the light switches on */
  useLayoutEffect(() => {
    if (!ready) return undefined;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.to(spot.current, { r: size(), duration: 2.4, ease: 'power3.inOut', onUpdate: paint }, 0);
      tl.fromTo('.hr-dim', { scale: 1.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 2.6 }, 0)
        .from('.hr-top > *', { y: -20, opacity: 0, duration: 1.2, stagger: 0.08 }, 0.6)
        .from('.hr-line > span', { yPercent: 115, duration: 1.4, stagger: 0.12 }, 0.7)
        .from('.hr-fade', { y: 24, opacity: 0, duration: 1.2, stagger: 0.1 }, 1.1)
        .from('.hr-thumb', { y: 30, opacity: 0, duration: 1, stagger: 0.07 }, 1.3);
    }, root);
    return () => ctx.revert();
  }, [ready]);

  /* scroll: the light opens to the whole frame, the picture pushes in */
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      /* the light grows from its intro size to the full frame as you scroll */
      const grow = { p: 0 };
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } });
      tl.to(grow, {
        p: 1,
        ease: 'none',
        onUpdate: () => {
          if (spot.current.r < size() * 0.98 && grow.p === 0) return;
          spot.current.r = size() + grow.p * Math.hypot(window.innerWidth, window.innerHeight) * 1.3;
          paint();
        },
      }, 0);
      tl.to('.hr-media', { scale: 1.12, ease: 'none' }, 0)
        .to('.hr-content', { yPercent: -25, opacity: 0, ease: 'none' }, 0)
        .to('.hr-side', { opacity: 0, ease: 'none' }, 0);
    }, root);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (reel) window.__lenis?.stop();
    else window.__lenis?.start();
    const esc = (e) => e.key === 'Escape' && setReel(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [reel]);

  const Slides = ({ dim }) =>
    HERO_SLIDES.map((src, i) => (
      <div key={src} className={`absolute inset-0 transition-opacity duration-[1600ms] ${i === slide ? 'opacity-100' : 'opacity-0'}`}>
        <img
          src={src}
          alt={!dim && i === 0 ? 'Model on a fashion runway' : ''}
          className={`h-full w-full object-cover ${i === slide ? 'kenburns' : ''} ${dim ? 'brightness-[0.22] saturate-0' : ''}`}
          loading={i === 0 ? 'eager' : 'lazy'}
          fetchpriority={i === 0 ? 'high' : 'auto'}
        />
      </div>
    ));

  return (
    <section ref={root} id="top" className="sticky top-0 h-[100svh] min-h-[600px] w-full overflow-hidden bg-ink text-bone" aria-label="Dreamz Production House">
      <div className="hr-media absolute inset-0">
        {/* the room in the dark */}
        <div className="hr-dim absolute inset-0"><Slides dim /></div>
        {/* the lit picture, seen through the spotlight */}
        <div
          ref={lit}
          className="absolute inset-0"
          style={{
            WebkitMaskImage: 'radial-gradient(circle var(--r) at var(--mx) var(--my), #000 0%, #000 35%, transparent 100%)',
            maskImage: 'radial-gradient(circle var(--r) at var(--mx) var(--my), #000 0%, #000 35%, transparent 100%)',
          }}
        >
          <Slides />
        </div>
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink/80 via-ink/20 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink/90 to-transparent" />

      {/* top line (not a header: just the name and a contact shortcut) */}
      <div className="hr-top container-luxe absolute inset-x-0 top-0 z-20 flex items-center justify-between pt-6 sm:pt-8">
        <span className="flex flex-col leading-none">
          <span className="font-display text-xl italic">Dreamz</span>
          <span className="mt-1 text-[8.5px] uppercase tracking-[0.38em] text-mute">Production House</span>
        </span>
        <button type="button" onClick={() => scrollToId('contact')} className="group flex items-center gap-3 text-[12px] uppercase tracking-[0.18em]">
          <span className="hidden sm:inline">Let’s Talk</span>
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-bone/40 transition-colors duration-500 group-hover:bg-bone group-hover:text-ink">↗</span>
        </button>
      </div>

      {/* title */}
      <div className="hr-content container-luxe relative z-10 flex h-full flex-col justify-end pb-[22vh] sm:justify-center sm:pb-0">
        <p className="hr-fade eyebrow mb-5">Since {BRAND.since} · {BRAND.city}</p>
        <h1 className="font-display text-[2.5rem] leading-[1.02] tracking-[-0.02em] sm:text-[3.6rem] lg:text-[4.4rem]">
          <span className="hr-line line-mask"><span>Dreamz</span></span>
          <span className="hr-line line-mask"><span className="italic">Production House</span></span>
        </h1>
        <p className="hr-fade mt-6 max-w-[380px] text-[15px] leading-7 text-bone/75">
          Fashion shows, pageants, films, web series, casting and ad films, made under one roof.
        </p>
        <div className="hr-fade mt-8 flex flex-wrap gap-3">
          <Button variant="light" onClick={() => scrollToId('services')}>Explore Services</Button>
          <Button variant="line" onClick={() => scrollToId('contact')}>Book a Consultation</Button>
        </div>
      </div>

      {/* bottom: reel thumbnails + showreel */}
      <div className="hr-side container-luxe absolute inset-x-0 bottom-6 z-20 flex items-end justify-between gap-4 sm:bottom-8">
        <div className="flex items-center gap-2">
          {HERO_SLIDES.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setSlide(i)}
              className={`hr-thumb relative h-14 w-11 overflow-hidden rounded-md transition-all duration-500 sm:h-16 sm:w-12 ${i === slide ? 'opacity-100 ring-1 ring-bone' : 'opacity-45 hover:opacity-90'}`}
              aria-label={`Show photo ${i + 1}`}
            >
              <img src={src} alt="" className="h-full w-full object-cover" loading="lazy" />
            </button>
          ))}
          <span className="hr-thumb ml-3 hidden text-[11px] tracking-[0.2em] text-mute sm:inline">
            {String(slide + 1).padStart(2, '0')} / {String(HERO_SLIDES.length).padStart(2, '0')}
          </span>
        </div>
        <button type="button" onClick={() => setReel(true)} className="hr-thumb group flex items-center gap-3 text-[12px] uppercase tracking-[0.18em]" data-cursor="Play" aria-label="Play the showreel">
          <span className="hidden sm:inline">Showreel</span>
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-bone text-ink transition-transform duration-500 ease-luxe group-hover:scale-110">▶</span>
        </button>
      </div>

      {/* showreel window */}
      {reel && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/95 p-5" role="dialog" aria-modal="true" aria-label="Showreel" onClick={() => setReel(false)}>
          <div className="w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <div className="relative aspect-video overflow-hidden rounded-xl bg-coal">
              {BRAND.showreel ? (
                <video src={BRAND.showreel} className="h-full w-full object-cover" controls autoPlay playsInline />
              ) : (
                <>
                  <img src={IMG.cinemaRig} alt="" className="h-full w-full object-cover opacity-40" />
                  <p className="absolute inset-0 flex items-center justify-center px-6 text-center font-display text-2xl italic sm:text-3xl">The new showreel is on its way.</p>
                </>
              )}
            </div>
          </div>
          <button type="button" onClick={() => setReel(false)} className="absolute right-5 top-5 flex h-12 w-12 items-center justify-center rounded-full border border-bone/30 hover:bg-bone hover:text-ink" aria-label="Close showreel">✕</button>
        </div>
      )}
    </section>
  );
}
