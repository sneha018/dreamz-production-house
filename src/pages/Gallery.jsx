import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../lib/gsap.js';
import { BRAND, SHOW } from '../data/content.js';

/* ───────────── PHOTOS ─────────────
   All photos from SHOW in content.js are used. To choose them yourself, replace this with a list:
   const PHOTOS = [SHOW[1], SHOW[5], '/gallery/finale-1.jpg']; */
const PHOTOS = [...new Set(Object.values(SHOW).filter((s) => typeof s === 'string' && s))];
const thumb = (u) => u.replace('w=1600', 'w=900');
const TUBE = BRAND.socials?.find((s) => /you\s*tube/i.test(s.name));
const INSTA = BRAND.socials?.find((s) => /insta/i.test(s.name));

/* ───────────── 1 · endless wall: drag it in any direction, tap a photo to open it ───────────── */
function Wall({ open }) {
  const root = useRef(null);
  const [size, setSize] = useState(null);
  const pos = useRef({ x: 0, y: 0, vx: 0, vy: 0 });
  useLayoutEffect(() => {
    const fit = () => {
      const W = root.current.clientWidth; const H = root.current.clientHeight;
      const gap = W < 700 ? 6 : 10;
      const w = Math.round(gsap.utils.clamp(150, 330, W * (W < 700 ? 0.44 : 0.215)));
      const h = Math.round(w * 1.38);
      setSize({ w, h, gap, cols: Math.ceil(W / (w + gap)) + 1, rows: Math.ceil(H / (h + gap)) + 2 });
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  useEffect(() => {
    if (!size) return;
    const el = root.current;
    const tiles = [...el.querySelectorAll('.t')];
    const { w, h, gap, cols, rows } = size;
    const TW = cols * (w + gap); const TH = rows * (h + gap);
    const p = pos.current;
    const still = prefersReducedMotion();
    const place = () => tiles.forEach((t, i) => {
      const c = i % cols; const r = Math.floor(i / cols);
      const x = gsap.utils.wrap(-w - gap, TW - w - gap, c * (w + gap) + p.x);
      const y = gsap.utils.wrap(-h - gap, TH - h - gap, r * (h + gap) + (c % 2 ? (h + gap) / 2 : 0) + p.y);
      t.style.transform = `translate3d(${x}px,${y}px,0)`;
    });
    let s = null; let raf = 0; let seen = true;
    const loop = () => {
      raf = 0;
      if (!seen) return;
      if (!s) {
        /* slow drift, plus whatever speed the last drag left behind */
        p.x += p.vx + (still ? 0 : -0.35); p.y += p.vy + (still ? 0 : -0.22);
        p.vx *= 0.94; p.vy *= 0.94;
      }
      place();
      raf = requestAnimationFrame(loop);
    };
    place();
    raf = requestAnimationFrame(loop);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) raf = requestAnimationFrame(loop); });
    io.observe(el);
    const down = (e) => { if (e.button) return; s = { x: e.clientX, y: e.clientY, far: 0 }; p.vx = p.vy = 0; el.classList.add('drag'); };
    const move = (e) => {
      if (!s) return;
      const dx = e.clientX - s.x; const dy = e.pointerType === 'touch' ? 0 : e.clientY - s.y;
      s.x = e.clientX; s.y = e.clientY; s.far += Math.abs(dx) + Math.abs(dy);
      p.x += dx; p.y += dy; p.vx = dx * 0.7; p.vy = dy * 0.7;
    };
    const up = (e) => {
      if (!s) return;
      const tap = s.far < 8 && e.type === 'pointerup';
      s = null; el.classList.remove('drag');
      if (tap) { const t = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.t'); if (t && el.contains(t)) open(+t.dataset.i, null); }
    };
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    return () => { cancelAnimationFrame(raf); io.disconnect(); el.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); };
  }, [size, open]);

  return (
    <section className="gl-top" id="top">
      {/* mouse and touch only; the same photos are listed below as buttons */}
      <div className="wall" ref={root} aria-hidden="true">
        {size && Array.from({ length: size.cols * size.rows }, (_, k) => {
          const i = (k * 5 + Math.floor(k / size.cols) * 2) % PHOTOS.length;
          return <div className="t" key={k} data-i={i} style={{ width: size.w, height: size.h }}><img src={thumb(PHOTOS[i])} alt="" draggable="false" decoding="async" /></div>;
        })}
      </div>
      <div className="tx"><h1>Gallery</h1><p>Drag the wall to look around. Tap a photo to open it.</p></div>
    </section>
  );
}

/* ───────────── 2 · every photo, in order ───────────── */
function Grid({ open }) {
  const root = useRef(null);
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.g').forEach((b, k) => {
        gsap.fromTo(b, { clipPath: k % 2 ? 'inset(0% 0% 100% 0%)' : 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, delay: (k % 3) * 0.07, ease: 'power4.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: b, start: 'top 92%', once: true } });
      });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <section className="gl-sec" ref={root}>
      <h2>All photos</h2>
      <div className="grid">
        {PHOTOS.map((s, i) => (
          <button type="button" className={`g ${i % 7 === 0 ? 'l' : ''}`} key={i} onClick={(e) => open(i, e.currentTarget)} aria-label={`Open photo ${i + 1} of ${PHOTOS.length}`}>
            <img src={i % 7 === 0 ? s : thumb(s)} alt="" loading="lazy" decoding="async" />
          </button>
        ))}
      </div>
      {(TUBE || INSTA) && (
        <div className="more">
          <h2>See more of our work</h2>
          <div className="btns">
            {TUBE && <a className="btn solid" href={TUBE.href} target="_blank" rel="noopener noreferrer">Watch on YouTube</a>}
            {INSTA && <a className="btn" href={INSTA.href} target="_blank" rel="noopener noreferrer">Follow on Instagram</a>}
          </div>
        </div>
      )}
    </section>
  );
}

/* ───────────── photo viewer: arrows, keys or swipe ───────────── */
function Viewer({ at, set, back }) {
  const box = useRef(null);
  const x0 = useRef(null);
  const n = PHOTOS.length;
  const step = (d) => set((v) => (v + d + n) % n);
  useEffect(() => {
    window.__lenis?.stop?.();
    box.current.querySelector('.x').focus({ preventScroll: true });
    const key = (e) => {
      if (e.key === 'Escape') set(-1);
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'Tab') {
        const b = [...box.current.querySelectorAll('button')];
        e.preventDefault();
        b[(b.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus();
      }
    };
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('keydown', key); window.__lenis?.start?.(); back.current?.focus({ preventScroll: true }); };
  }, []);
  return (
    <div className="lb" ref={box} role="dialog" aria-modal="true" aria-label="Photo viewer" onPointerDown={(e) => { x0.current = e.clientX; }}
      onPointerUp={(e) => { const d = e.clientX - (x0.current ?? e.clientX); if (Math.abs(d) > 50) step(d < 0 ? 1 : -1); }}>
      <img key={at} src={PHOTOS[at]} alt={`Photo ${at + 1} of ${n}`} draggable="false" />
      <div className="bar">
        <span>{at + 1} of {n}</span>
        <button type="button" onClick={() => step(-1)}>Previous</button>
        <button type="button" onClick={() => step(1)}>Next</button>
        <button type="button" className="x" onClick={() => set(-1)}>Close</button>
      </div>
    </div>
  );
}

/* ───────────── page (header: Navbar.jsx, footer: Footer.jsx) ───────────── */
export default function Gallery() {
  useEffect(() => {
    const before = document.title;
    document.title = 'Gallery | Dreamz Production House';
    if (!window.location.hash) window.scrollTo(0, 0);
    let alive = true;
    const re = () => alive && ScrollTrigger.refresh();
    window.addEventListener('load', re);
    const t = setTimeout(re, 200);
    document.fonts?.ready?.then(re);
    return () => { alive = false; document.title = before; window.removeEventListener('load', re); clearTimeout(t); };
  }, []);
  const [at, setAt] = useState(-1);
  const back = useRef(null);
  const open = useRef((i, el) => { back.current = el; setAt(i); }).current;
  return (
    <main className="gl">
      <style>{CSS}</style>
      <Wall open={open} />
      <Grid open={open} />
      {at >= 0 && <Viewer at={at} set={setAt} back={back} />}
    </main>
  );
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,300..900&display=swap');
.gl{--pad:clamp(18px,3.4vw,56px);--ease:cubic-bezier(.7,0,.15,1);background:#000;color:#fff;font-family:'Archivo',system-ui,sans-serif;font-size:16px;line-height:1.6;overflow-x:clip;-webkit-font-smoothing:antialiased}
.gl,.gl *{box-sizing:border-box}
.gl :where(h1,h2,h3,p,ul,ol,dl,dd){margin:0;padding:0}
.gl :where(ul,ol){list-style:none}
.gl :where(img){display:block;width:100%;height:100%;object-fit:cover;object-position:50% 22%}
.gl :where(a){color:inherit;text-decoration:none}
.gl :where(button,input,select,textarea){font:inherit;color:inherit}
.gl :where(button){background:none;border:0;padding:0;cursor:pointer;text-align:left}
.gl :focus-visible{outline:2px solid currentColor;outline-offset:4px}
.gl h1,.gl h2{font-weight:700;line-height:1.08;letter-spacing:-.025em;text-wrap:balance}
.gl h1{font-size:clamp(34px,4.4vw,64px)}
.gl h2{font-size:clamp(28px,3.3vw,48px)}
.gl-sec{position:relative;padding:clamp(72px,8vw,124px) var(--pad)}
.gl .btns{display:flex;flex-wrap:wrap;gap:10px}
.gl .btn{display:inline-block;padding:14px 24px;border:1px solid #fff;font-weight:600;font-size:15px;line-height:1.3;transition:background-color .3s,color .3s}
.gl .btn.solid{background:#fff;color:#000}
@media (hover:hover){.gl .btn:hover{background:#fff;color:#000}.gl .btn.solid:hover{background:#000;color:#fff}}
.gl-foot{position:relative;z-index:1;background:#000;display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px 28px;padding:26px var(--pad);border-top:1px solid rgba(255,255,255,.35);font-size:15px}
.gl-foot .so{display:flex;flex-wrap:wrap;gap:22px}
.gl-foot a:hover{text-decoration:underline;text-underline-offset:5px}
.gl .lb{position:fixed;inset:0;z-index:180;background:#000;color:#fff;display:grid;grid-template-rows:minmax(0,1fr) auto;animation:gl-in .35s}
@keyframes gl-in{from{opacity:0}}
.gl .lb>img{object-fit:contain;min-height:0;padding:20px 20px 0}
.gl .lb .bar{display:flex;flex-wrap:wrap;gap:4px 28px;align-items:center;padding:12px var(--pad)}
.gl .lb .bar span{margin-right:auto}
.gl .lb button{min-height:44px;font-weight:600}
.gl .lb>img{animation:gl-in .4s;user-select:none}
.gl .lb{touch-action:none}

/* 1 wall */
.gl-top{position:relative;height:100svh;min-height:520px;overflow:hidden}
.gl-top .wall{position:absolute;inset:0;cursor:grab;touch-action:pan-y;user-select:none}
.gl-top .wall.drag{cursor:grabbing}
.gl-top .t{position:absolute;left:0;top:0;overflow:hidden;will-change:transform}
.gl-top .t img{pointer-events:none;transition:transform .9s var(--ease),filter .5s}
@media (hover:hover){.gl-top .wall:hover .t:not(:hover) img{filter:brightness(.6)}.gl-top .t:hover img{transform:scale(1.05)}}
.gl-top::after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(to top,rgba(0,0,0,.9),transparent 36%)}
.gl-top .tx{position:absolute;z-index:1;left:var(--pad);right:var(--pad);bottom:clamp(28px,5vh,52px);pointer-events:none}
.gl-top .tx p{margin-top:8px;font-size:clamp(16px,1.3vw,19px)}

/* 2 grid */
.gl .grid{margin-top:clamp(28px,3.4vw,52px);display:grid;grid-template-columns:repeat(4,1fr);grid-auto-flow:dense;gap:6px}
.gl .g{overflow:hidden;aspect-ratio:3/4}
.gl .g.l{grid-column:span 2;grid-row:span 2}
.gl .g:focus-visible{outline-offset:-5px}
.gl .g img{transition:transform 1s var(--ease)}
@media (hover:hover){.gl .g:hover img{transform:scale(1.05)}}
.gl .more{margin-top:clamp(56px,7vw,110px);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:22px}
@media (max-width:899px){.gl .grid{grid-template-columns:1fr 1fr}}
@media (prefers-reduced-motion:reduce){.gl *{transition-duration:.01s!important;animation:none!important}}
`;