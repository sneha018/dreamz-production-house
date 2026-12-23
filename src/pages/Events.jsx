import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../lib/gsap.js';
import { IMG, SHOW, waLink } from '../data/content.js';

/* ───────────── UPCOMING EVENTS ─────────────
   date      '2027-03-14T18:00' when it is fixed. Leave '' and the page says "To be announced".
             Once the date is over, the event moves to the past list by itself.
   img/imgs  photo numbers from SHOW in content.js, or image links like '/events/meerut-1.jpg'
   cover     short line printed on the magazine cover (optional)
   register  registration link. Leave it out and the button opens WhatsApp. */
const UPCOMING = [
  { title: 'Bharat Designer Show', season: 'Season 2', date: '', city: '', img: 1, text: 'Emerging and established designers on one runway.' },
  { title: 'Mr, Miss India Super Model', season: 'Season 13', date: '', city: '', img: 7, text: 'A national search for new models.', auditions: 'Online on Zoom, or in person in your state', prize: '₹2 lakh, shared across all categories', cover: '₹2 lakh in prizes' },
  { title: 'Mrs India Universal', season: 'Season 13', date: '', city: '', img: 13, text: 'A pageant for married women across India.', auditions: 'Online on Zoom, or in person in your state', prize: '₹2 lakh, shared across all categories', cover: '₹2 lakh in prizes' },
  { title: 'Mr, Miss, Mrs Meerut', season: 'Season 7', date: '', city: '', img: 9, text: 'The city’s own pageant.', auditions: 'Online on Zoom, or in person', prize: '₹50,000 for all categories', cover: '₹50,000 in prizes' },
];

/* ───────────── PAST EVENTS ───────────── the first one with photos becomes the big feature */
const PAST = [
  {
    year: 2025, title: 'Bharat Designer Show 2025', when: '11 January 2025', city: 'Noida Film City',
    text: 'Traditional Indian craft met contemporary design, and new designers shared the runway with established names.',
    facts: [['Showstopper', 'Zoya Afroz'], ['Makeup partner', 'Dubai Beauty School']],
    imgs: [3, 4, 5, 6, 8, 10],
  },
  { year: 2021, title: 'Mr, Mrs and Miss India Supermodel', imgs: [] },
  { year: 2019, title: 'India Super Model Hunt', text: 'Semi-final and grand finale.', imgs: [] },
];

const JOURNEY = [
  ['Audition', 'On a Zoom video call, or in person.'],
  ['Grooming days', 'Finalists train together in choreography, makeup and photo shoots.'],
  ['Grand finale', 'You walk in front of the judges, in a show made for national TV.'],
  ['After the crown', 'Prize money, hampers and work in ads, music videos and shows.'],
];

/* ───────────── helpers ───────────── */
const src = (i) => (typeof i === 'number' ? SHOW[i] : i);
const pics = (a = []) => a.map(src).filter(Boolean);
const over = (e) => e.date && new Date(e.date).getTime() < Date.now();
const day = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
const left = (d) => Math.ceil((new Date(d).getTime() - Date.now()) / 86400000);
const NEXT = UPCOMING.filter((e) => !over(e));
const DONE = [...UPCOMING.filter(over).map((e) => ({ ...e, year: new Date(e.date).getFullYear(), title: `${e.title}, ${e.season}`, when: day(e.date), imgs: e.imgs || [e.img] })), ...PAST].sort((a, b) => b.year - a.year);
const BIG = DONE.find((e) => pics(e.imgs).length > 1);
const REST = DONE.filter((e) => e !== BIG);
const link = (e) => e.register || waLink(`Hi Dreamz, I would like to register for ${e.title}, ${e.season}.`);
const out = { target: '_blank', rel: 'noopener noreferrer' };

/* ───────────── 1 · the next events as magazine covers: drag, tap or use the arrows ───────────── */
function Covers() {
  const root = useRef(null);
  const drag = useRef(null);
  const [act, setAct] = useState(0);
  const [ready, setReady] = useState(false);
  const n = NEXT.length;
  const go = (d) => setAct((v) => (v + d + n) % n);
  useEffect(() => { const t = setTimeout(() => setReady(true), 250); return () => clearTimeout(t); }, []);
  const down = (e) => { drag.current = { x: e.clientX, moved: false }; };
  const up = (e) => {
    const s = drag.current;
    if (!s) return;
    const d = e.clientX - s.x;
    s.moved = Math.abs(d) > 40;
    if (s.moved) go(d < 0 ? 1 : -1);
  };
  const e = NEXT[act];
  if (!n) {
    return (
      <section className="ev-top none" id="top">
        <div className="glow" aria-hidden="true"><img className="on" src={IMG.stage} alt="" /></div>
        <div className="info"><h1>New dates are coming</h1><p>Message us and we will tell you when the next event is fixed.</p><a className="btn solid" href={waLink('Hi Dreamz, please tell me about your next event.')} {...out}>Tell me on WhatsApp</a></div>
      </section>
    );
  }
  return (
    <section className={`ev-top ${ready ? 'ready' : ''}`} id="top" ref={root}>
      {/* the room takes the colour of the cover in front */}
      <div className="glow" aria-hidden="true">{NEXT.map((x, k) => <img key={k} src={src(x.img)} alt="" className={k === act ? 'on' : ''} />)}</div>
      <div className="info">
        <h1>Upcoming events</h1>
        <div className="sw" key={act} aria-live="polite">
          <h2>{e.title}</h2>
          <p>{e.season}. {e.text}</p>
          <dl>
            <div><dt>Date</dt><dd>{e.date ? day(e.date) : 'To be announced'}{e.date && left(e.date) > 0 ? `, ${left(e.date)} days to go` : ''}</dd></div>
            {e.city && <div><dt>Place</dt><dd>{e.city}</dd></div>}
            {e.auditions && <div><dt>Auditions</dt><dd>{e.auditions}</dd></div>}
            {e.prize && <div><dt>Prize</dt><dd>{e.prize}</dd></div>}
          </dl>
        </div>
        <div className="btns">
          <a className="btn solid" href={link(e)} {...out}>Register</a>
          {n > 1 && <><button type="button" className="btn" onClick={() => go(-1)}>Previous</button><button type="button" className="btn" onClick={() => go(1)}>Next</button></>}
        </div>
      </div>
      <div className="stage" onPointerDown={down} onPointerUp={up} onPointerCancel={() => { drag.current = null; }}>
        {NEXT.map((x, k) => {
          let d = k - act;
          if (d > n / 2) d -= n;
          if (d < -n / 2) d += n;
          return (
            <button type="button" key={k} className={`cover ${d === 0 ? 'on' : ''}`} style={{ '--d': d, '--a': Math.abs(d), '--s': Math.sign(d), zIndex: 10 - Math.abs(d) }} onClick={() => { if (!drag.current?.moved) setAct(k); }} aria-label={`Show ${x.title}, ${x.season}`} aria-pressed={d === 0}>
              <img src={src(x.img)} alt="" draggable="false" decoding="async" />
              <span className="mast">Dreamz</span>
              <span className="iss">{x.season}</span>
              <span className="ln">{x.cover && <em>{x.cover}</em>}<strong>{x.title}</strong></span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

/* ───────────── 2 · how a pageant works ───────────── */
function Journey() {
  const root = useRef(null);
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('ol', { '--l': 0 }, { '--l': 1, ease: 'none', scrollTrigger: { trigger: 'ol', start: 'top 85%', end: 'top 35%', scrub: 0.4 } });
      gsap.fromTo('li', { opacity: 0.25 }, { opacity: 1, stagger: 0.25, ease: 'none', scrollTrigger: { trigger: 'ol', start: 'top 85%', end: 'top 35%', scrub: 0.4 } });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <section className="ev-sec ev-way" ref={root}>
      <h2>How our pageants work</h2>
      <ol>{JOURNEY.map(([t, p]) => <li key={t}><h3>{t}</h3><p>{p}</p></li>)}</ol>
    </section>
  );
}

/* ───────────── 3 · past events ───────────── */
function Past() {
  const root = useRef(null);
  const strip = useRef(null);
  const from = useRef(null);
  const box = useRef(null);
  const [open, setOpen] = useState(-1);
  const ph = BIG ? pics(BIG.imgs) : [];
  const isOpen = open >= 0;
  useLayoutEffect(() => {
    if (prefersReducedMotion() || !BIG) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.big .im', { clipPath: 'inset(14% 18% 14% 18%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: '.big', start: 'top 90%', end: 'top top', scrub: 0.3 } });
      gsap.fromTo('.big .im img', { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.big', start: 'top 90%', end: 'bottom bottom', scrub: 0.3 } });
      gsap.fromTo(strip.current.children, { x: 160 }, { x: 0, ease: 'none', stagger: 0.04, scrollTrigger: { trigger: strip.current, start: 'top 100%', end: 'top 45%', scrub: 0.5 } });
    }, root);
    return () => ctx.revert();
  }, []);

  /* drag the photo strip with the mouse; touch and trackpad scroll it natively */
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    let s = null;
    const down = (e) => { if (e.pointerType === 'mouse' && e.button === 0) s = { x: e.clientX, l: el.scrollLeft, m: false }; };
    const move = (e) => { if (!s) return; const d = e.clientX - s.x; if (Math.abs(d) > 5) { s.m = true; el.classList.add('drag'); } el.scrollLeft = s.l - d; };
    const up = () => { if (s?.m) { const stop = (e) => { e.stopPropagation(); e.preventDefault(); }; el.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => el.removeEventListener('click', stop, true), 50); } s = null; el.classList.remove('drag'); };
    el.addEventListener('pointerdown', down); window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
    return () => { el.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    window.__lenis?.stop?.();
    const back = from.current;
    box.current.querySelector('.x').focus({ preventScroll: true });
    const key = (e) => {
      if (e.key === 'Escape') setOpen(-1);
      if (e.key === 'ArrowRight') setOpen((v) => (v + 1) % ph.length);
      if (e.key === 'ArrowLeft') setOpen((v) => (v - 1 + ph.length) % ph.length);
      if (e.key === 'Tab') {
        const b = [...box.current.querySelectorAll('button')];
        e.preventDefault();
        b[(b.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus();
      }
    };
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('keydown', key); window.__lenis?.start?.(); back?.focus({ preventScroll: true }); };
  }, [isOpen, ph.length]);

  return (
    <section className="ev-past" id="past" ref={root}>
      {BIG && (
        <>
          <div className="big">
            <div className="im" aria-hidden="true"><img src={ph[0]} alt="" loading="lazy" decoding="async" /></div>
            <div className="tx">
              <h2>{BIG.title}</h2>
              <p className="wh">{[BIG.when, BIG.city].filter(Boolean).join(', ')}</p>
              {BIG.text && <p>{BIG.text}</p>}
              {BIG.facts && <dl>{BIG.facts.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>}
            </div>
          </div>
          <div className="strip" ref={strip} data-lenis-prevent-horizontal>
            {ph.map((s, i) => (
              <button type="button" key={i} onClick={(ev) => { from.current = ev.currentTarget; setOpen(i); }} aria-label={`Open photo ${i + 1} of ${ph.length}`}><img src={s} alt="" draggable="false" loading="lazy" decoding="async" /></button>
            ))}
          </div>
        </>
      )}
      {REST.length > 0 && (
        <div className="ev-sec rest">
          <h2>Earlier events</h2>
          <ul>{REST.map((e) => <li key={e.title}><b>{e.year}</b><div><h3>{e.title}</h3>{(e.when || e.city) && <p>{[e.when, e.city].filter(Boolean).join(', ')}</p>}{e.text && <p>{e.text}</p>}</div></li>)}</ul>
          <div className="btns"><a className="btn solid" href="/gallery">See the gallery</a><a className="btn" href="/casting">Apply for casting</a></div>
        </div>
      )}
      {isOpen && (
        <div className="lb" ref={box} role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={() => setOpen(-1)}>
          <img src={ph[open]} alt={`${BIG.title}, photo ${open + 1}`} onClick={(e) => e.stopPropagation()} />
          <div className="bar" onClick={(e) => e.stopPropagation()}>
            <span>{open + 1} of {ph.length}</span>
            <button type="button" onClick={() => setOpen((open - 1 + ph.length) % ph.length)}>Previous</button>
            <button type="button" onClick={() => setOpen((open + 1) % ph.length)}>Next</button>
            <button type="button" className="x" onClick={() => setOpen(-1)}>Close</button>
          </div>
        </div>
      )}
    </section>
  );
}

/* ───────────── page (header: Navbar.jsx, footer: Footer.jsx) ───────────── */
export default function Events() {
  useEffect(() => {
    const before = document.title;
    document.title = 'Events | Dreamz Production House';
    if (!window.location.hash) window.scrollTo(0, 0);
    let alive = true;
    const re = () => alive && ScrollTrigger.refresh();
    window.addEventListener('load', re);
    const t = setTimeout(re, 200);
    document.fonts?.ready?.then(re);
    return () => { alive = false; document.title = before; window.removeEventListener('load', re); clearTimeout(t); };
  }, []);
  return (
    <main className="ev">
      <style>{CSS}</style>
      <Covers />
      <Journey />
      <Past />
    </main>
  );
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,300..900&display=swap');
.ev{--pad:clamp(18px,3.4vw,56px);--ease:cubic-bezier(.7,0,.15,1);background:#000;color:#fff;font-family:'Archivo',system-ui,sans-serif;font-size:16px;line-height:1.6;overflow-x:clip;-webkit-font-smoothing:antialiased}
.ev,.ev *{box-sizing:border-box}
.ev :where(h1,h2,h3,p,ul,ol,dl,dd){margin:0;padding:0}
.ev :where(ul,ol){list-style:none}
.ev :where(img){display:block;width:100%;height:100%;object-fit:cover;object-position:50% 22%}
.ev :where(a){color:inherit;text-decoration:none}
.ev :where(button,input,select,textarea){font:inherit;color:inherit}
.ev :where(button){background:none;border:0;padding:0;cursor:pointer;text-align:left}
.ev :focus-visible{outline:2px solid currentColor;outline-offset:4px}
.ev h1,.ev h2{font-weight:700;line-height:1.08;letter-spacing:-.025em;text-wrap:balance}
.ev h1{font-size:clamp(34px,4.4vw,64px)}
.ev h2{font-size:clamp(28px,3.3vw,48px)}
.ev-sec{position:relative;padding:clamp(72px,8vw,124px) var(--pad)}
.ev .btns{display:flex;flex-wrap:wrap;gap:10px}
.ev .btn{display:inline-block;padding:14px 24px;border:1px solid #fff;font-weight:600;font-size:15px;line-height:1.3;transition:background-color .3s,color .3s}
.ev .btn.solid{background:#fff;color:#000}
@media (hover:hover){.ev .btn:hover{background:#fff;color:#000}.ev .btn.solid:hover{background:#000;color:#fff}}
.ev-foot{position:relative;z-index:1;background:#000;display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px 28px;padding:26px var(--pad);border-top:1px solid rgba(255,255,255,.35);font-size:15px}
.ev-foot .so{display:flex;flex-wrap:wrap;gap:22px}
.ev-foot a:hover{text-decoration:underline;text-underline-offset:5px}
.ev .lb{position:fixed;inset:0;z-index:180;background:#000;color:#fff;display:grid;grid-template-rows:minmax(0,1fr) auto;animation:ev-in .35s}
@keyframes ev-in{from{opacity:0}}
.ev .lb>img{object-fit:contain;min-height:0;padding:20px 20px 0}
.ev .lb .bar{display:flex;flex-wrap:wrap;gap:4px 28px;align-items:center;padding:12px var(--pad)}
.ev .lb .bar span{margin-right:auto}
.ev .lb button{min-height:44px;font-weight:600}

/* 1 covers */
.ev-top{position:relative;isolation:isolate;min-height:max(100svh,640px);overflow:hidden;display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);align-items:center;gap:clamp(20px,3vw,48px);padding:104px var(--pad) 48px}
.ev-top .glow{position:absolute;z-index:-1;left:50%;top:50%;width:25%;height:25%;transform:translate(-50%,-50%) scale(4.4);filter:blur(16px) brightness(.5)}
.ev-top .glow img{position:absolute;inset:0;opacity:0;transition:opacity 1s}
.ev-top .glow .on{opacity:1}
.ev-top::before{content:'';position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,rgba(0,0,0,.72),rgba(0,0,0,.25) 60%),linear-gradient(to top,#000,transparent 24%)}
.ev-top h1{font-size:clamp(17px,1.35vw,20px);font-weight:600;letter-spacing:0;line-height:1.4;margin-bottom:12px}
.ev-top h2{font-size:clamp(34px,4.4vw,64px);line-height:1.04}
.ev-top .sw>*{animation:ev-up .7s cubic-bezier(.2,.8,.2,1) both}
.ev-top .sw>:nth-child(2){animation-delay:.07s}.ev-top .sw>:nth-child(3){animation-delay:.14s}
@keyframes ev-up{from{opacity:0;transform:translateY(22px)}}
.ev-top .sw p{margin-top:14px;font-size:clamp(16px,1.3vw,19px);max-width:32em}
.ev-top dl{margin:22px 0 26px;max-width:520px;min-height:9.6em}
.ev-top dl>div{display:grid;grid-template-columns:96px 1fr;gap:16px;padding:10px 0;border-top:1px solid rgba(255,255,255,.45)}
.ev-top dd{font-weight:650}
.ev-top.none{grid-template-columns:1fr;align-items:end}.ev-top.none h1{font-size:clamp(34px,4.4vw,64px);line-height:1.05}.ev-top.none .btn{margin-top:20px}
.ev-top .stage{position:relative;height:min(76svh,680px);perspective:1500px;touch-action:pan-y;user-select:none}
.ev .cover{--w:min(31vw,calc(min(76svh,680px)*.72));position:absolute;left:50%;top:50%;width:var(--w);aspect-ratio:3/4.15;overflow:hidden;color:#fff;cursor:pointer;transform:translate(-50%,-50%) translateX(calc(var(--s)*32% + var(--d)*24%)) translateZ(calc(var(--a)*-210px)) rotateY(calc(var(--s)*-34deg));transition:transform .9s var(--ease),filter .6s;filter:brightness(calc(1 - var(--a)*.32));box-shadow:0 40px 90px rgba(0,0,0,.6)}
.ev-top:not(.ready) .cover{transform:translate(-50%,-30%) translateZ(-500px)}
.ev .cover::after{content:'';position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,.45),transparent 28%,transparent 52%,rgba(0,0,0,.85))}
.ev .cover span{position:absolute;z-index:1;left:6%;right:6%;line-height:1.05}
.ev .cover .mast{top:3.2%;font-weight:850;font-size:calc(var(--w)*.2);letter-spacing:-.055em;font-stretch:112%;text-align:center;line-height:.95;left:0;right:0}
.ev .cover .iss{top:calc(3.2% + var(--w)*.2);font-weight:650;font-size:max(13px,calc(var(--w)*.036));text-align:right}
.ev .cover .ln{bottom:5%;display:grid;gap:8px}
.ev .cover strong{font-size:calc(var(--w)*.098);font-weight:800;letter-spacing:-.03em;font-stretch:80%;line-height:1}
.ev .cover em{font-style:normal;font-weight:650;font-size:max(13px,calc(var(--w)*.04))}

/* 2 journey */
.ev-way ol{--l:1;counter-reset:s;position:relative;margin-top:clamp(28px,3.6vw,56px);display:grid;grid-template-columns:repeat(4,1fr);gap:24px clamp(20px,2.6vw,44px);padding-top:26px}
.ev-way ol::before{content:'';position:absolute;left:0;right:0;top:0;height:2px;background:#fff;transform:scaleX(var(--l));transform-origin:0 50%}
.ev-way li{counter-increment:s}
.ev-way li::before{content:counter(s);display:block;font-weight:700;font-size:16px;margin-bottom:10px}
.ev h3{font-size:clamp(19px,1.7vw,24px);font-weight:700;line-height:1.25;letter-spacing:-.015em}
.ev-way li p{margin-top:6px;max-width:26em}

/* 3 past */
.ev-past .big{position:relative;min-height:100svh;display:flex;align-items:flex-end;overflow:hidden}
.ev-past .im{position:absolute;inset:0}
.ev-past .im::after{content:'';position:absolute;inset:0;background:linear-gradient(to top,#000 2%,rgba(0,0,0,.6) 40%,transparent 74%)}
.ev-past .tx{position:relative;padding:120px var(--pad) 34px;max-width:900px}
.ev-past .tx p{max-width:40em;margin-top:10px}
.ev-past .wh{font-weight:700;font-size:clamp(17px,1.35vw,20px)}
.ev-past .tx dl{display:flex;flex-wrap:wrap;gap:10px clamp(28px,4vw,64px);margin-top:18px}
.ev-past dd{font-weight:700;font-size:18px;line-height:1.35}
.ev-past .strip{display:flex;gap:6px;padding:0 var(--pad);overflow-x:auto;scrollbar-width:none;cursor:grab}
.ev-past .strip::-webkit-scrollbar{display:none}
.ev-past .strip.drag{cursor:grabbing}
.ev-past .strip button{flex:none;height:clamp(260px,34vw,500px);aspect-ratio:3/4;overflow:hidden;cursor:inherit}
.ev-past .strip button:focus-visible{outline-offset:-5px}
.ev-past .strip img{transition:transform 1s var(--ease)}
@media (hover:hover){.ev-past .strip button:hover img{transform:scale(1.05)}}
.ev-past .rest ul{margin:clamp(24px,3vw,44px) 0 36px;border-bottom:1px solid rgba(255,255,255,.4)}
.ev-past .rest li{display:grid;grid-template-columns:minmax(80px,3fr) 9fr;gap:20px;align-items:baseline;padding:clamp(16px,1.8vw,26px) 0;border-top:1px solid rgba(255,255,255,.4)}
.ev-past .rest b{font-size:clamp(22px,2.2vw,32px);letter-spacing:-.025em;line-height:1.1}

@media (max-width:899px){
  .ev-top{grid-template-columns:minmax(0,1fr);padding:84px var(--pad) 36px;gap:26px}
  .ev-top .stage{order:-1;height:calc(min(62vw,40svh)*1.42);margin-inline:calc(var(--pad)*-1);overflow:hidden}
  .ev .cover{--w:min(62vw,40svh)}
  .ev-top::before{background:linear-gradient(transparent,rgba(0,0,0,.6) 45%,#000)}
  .ev-top dl{min-height:0;margin:16px 0 22px}
  .ev-way ol{grid-template-columns:1fr 1fr}
}
@media (max-width:480px){.ev-top .btn{padding-inline:18px}.ev-way ol{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){.ev *{transition-duration:.01s!important;animation:none!important}}
`;