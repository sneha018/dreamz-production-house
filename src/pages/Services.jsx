import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, prefersReducedMotion, scrollToId } from '../lib/gsap.js';
import { BRAND, DIVISIONS, waLink } from '../data/content.js';

/* ───────────── content ─────────────
   Names, photos and tags come from content.js. These lines replace its text for the matching service. */
const TEXT = [
  [/movie|film/i, 'We handle the complete filmmaking process, from script development to post-production.'],
  [/web/i, 'High-quality episodic stories for OTT platforms, told for today’s digital audience.'],
  [/\bad\b|advert/i, 'Brand stories that help businesses connect with their customers.'],
];
/* a second button for services that have their own page */
const MORE = [
  [/fashion|pageant/i, '/events', 'See the events'],
  [/casting/i, '/casting', 'Apply for casting'],
];
const about = (d) => TEXT.find(([re]) => re.test(d.title))?.[1] || d.text;
const more = (d) => MORE.find(([re]) => re.test(d.title));
const ask = (d) => `/contact?service=${encodeURIComponent(d.title)}`;

/* ───────────── 1 · the menu: point at a service and its photo takes the screen ───────────── */
function Pick() {
  const root = useRef(null);
  const [on, setOn] = useState(0);
  const held = useRef(false);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const t = setInterval(() => {
      if (!held.current && !document.hidden && window.scrollY < window.innerHeight * 0.6) setOn((v) => (v + 1) % DIVISIONS.length);
    }, 3000);
    return () => clearInterval(t);
  }, []);
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.pics', { clipPath: 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'power4.inOut' });
      gsap.fromTo('h1, li', { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.9, delay: 0.5, stagger: 0.07, ease: 'power3.out', clearProps: 'transform,opacity' });
    }, root);
    return () => ctx.revert();
  }, []);
  const hold = (k) => { held.current = true; setOn(k); };
  return (
    <section className="sv-top" id="top" ref={root}>
      <div className="pics" aria-hidden="true">{DIVISIONS.map((d, k) => <img key={d.id} src={d.img} alt="" className={k === on ? 'on' : ''} decoding="async" />)}</div>
      <div className="tx">
        <h1>What can we make for you?</h1>
        <ul onPointerLeave={() => { held.current = false; }}>
          {DIVISIONS.map((d, k) => (
            <li key={d.id} className={k === on ? 'on' : ''}>
              <button type="button" onClick={() => scrollToId(`s-${d.id}`)} onPointerEnter={(e) => e.pointerType === 'mouse' && hold(k)} onFocus={() => hold(k)}>{d.title}</button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────────── 2 · one full-screen scene per service; each one covers the last ───────────── */
function Scenes() {
  const root = useRef(null);
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const marks = gsap.utils.toArray('.mk');
      gsap.utils.toArray('.sc').forEach((s, k) => {
        const mk = marks[k];
        gsap.fromTo(s.querySelector('.ph'), { clipPath: 'inset(0% 42% 0% 42%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: mk, start: 'top 85%', end: 'top 5%', scrub: 0.4 } });
        gsap.fromTo(s.querySelector('.ph img'), { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: mk, start: 'top 85%', end: 'top -20%', scrub: 0.4 } });
        gsap.fromTo(s.querySelector('h2'), { '--w': 66 }, { '--w': 106, ease: 'none', scrollTrigger: { trigger: mk, start: 'top 70%', end: 'top 5%', scrub: 0.4 } });
        if (marks[k + 1]) gsap.fromTo(s.querySelector('.in'), { opacity: 1 }, { opacity: 0.25, ease: 'none', scrollTrigger: { trigger: marks[k + 1], start: 'top 100%', end: 'top 10%', scrub: true } });
      });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <div className="sv-scenes" ref={root}>
      {DIVISIONS.map((d, k) => [
        /* the marker stays in the page flow, so links land correctly while scenes are stuck */
        <div className="mk" id={`s-${d.id}`} key={`m${d.id}`} />,
        <section className={`sc ${k % 2 ? 'flip' : ''}`} key={d.id} aria-label={d.title}>
          <div className="in">
            <div className="ph"><img src={d.img} alt="" loading="lazy" decoding="async" /></div>
            <div className="tx">
              <h2>{d.title}</h2>
              <p>{about(d)}</p>
              <ul>{d.tags.map((t) => <li key={t}>{t}</li>)}</ul>
              <div className="btns">
                <a className="btn solid" href={ask(d)}>Enquire</a>
                {more(d) && <a className="btn" href={more(d)[1]}>{more(d)[2]}</a>}
              </div>
            </div>
          </div>
        </section>,
      ])}
    </div>
  );
}

/* ───────────── page (the header comes from Navbar.jsx) ───────────── */
export default function Services() {
  useEffect(() => {
    const before = document.title;
    document.title = 'Services | Dreamz Production House';
    if (!window.location.hash) window.scrollTo(0, 0);
    let alive = true;
    const re = () => alive && ScrollTrigger.refresh();
    window.addEventListener('load', re);
    const t = setTimeout(re, 200);
    document.fonts?.ready?.then(re);
    return () => { alive = false; document.title = before; window.removeEventListener('load', re); clearTimeout(t); };
  }, []);
  return (
    <main className="sv">
      <style>{CSS}</style>
      <Pick />
      <Scenes />
      <section className="sv-sec sv-end">
        <h2>Need more than one?</h2>
        <p>A launch can need a show, a film and new faces together. Tell us the idea and we will plan it as one project.</p>
        <div className="btns">
          <a className="btn solid" href="/contact">Start a project</a>
          <a className="btn" href={waLink('Hi Dreamz, I need help choosing the right service.')} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
        </div>
      </section>
      <footer className="sv-foot">
        <span>© {BRAND.since}–{new Date().getFullYear()} {BRAND.name}</span>
        <span className="so">{BRAND.socials.map((s) => <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer">{s.name}</a>)}</span>
      </footer>
    </main>
  );
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,300..900&display=swap');
.sv{--pad:clamp(18px,3.4vw,56px);--ease:cubic-bezier(.7,0,.15,1);background:#000;color:#fff;font-family:'Archivo',system-ui,sans-serif;font-size:16px;line-height:1.6;overflow-x:clip;-webkit-font-smoothing:antialiased}
.sv,.sv *{box-sizing:border-box}
.sv :where(h1,h2,h3,p,ul,ol,dl,dd){margin:0;padding:0}
.sv :where(ul,ol){list-style:none}
.sv :where(img){display:block;width:100%;height:100%;object-fit:cover;object-position:50% 22%}
.sv :where(a){color:inherit;text-decoration:none}
.sv :where(button,input,select,textarea){font:inherit;color:inherit}
.sv :where(button){background:none;border:0;padding:0;cursor:pointer;text-align:left}
.sv :focus-visible{outline:2px solid currentColor;outline-offset:4px}
.sv h1,.sv h2{font-weight:700;line-height:1.08;letter-spacing:-.025em;text-wrap:balance}
.sv h1{font-size:clamp(34px,4.4vw,64px)}
.sv h2{font-size:clamp(28px,3.3vw,48px)}
.sv-sec{position:relative;padding:clamp(72px,8vw,124px) var(--pad)}
.sv .btns{display:flex;flex-wrap:wrap;gap:10px}
.sv .btn{display:inline-block;padding:14px 24px;border:1px solid #fff;font-weight:600;font-size:15px;line-height:1.3;transition:background-color .3s,color .3s}
.sv .btn.solid{background:#fff;color:#000}
@media (hover:hover){.sv .btn:hover{background:#fff;color:#000}.sv .btn.solid:hover{background:#000;color:#fff}}
.sv-foot{position:relative;z-index:1;background:#000;display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px 28px;padding:26px var(--pad);border-top:1px solid rgba(255,255,255,.35);font-size:15px}
.sv-foot .so{display:flex;flex-wrap:wrap;gap:22px}
.sv-foot a:hover{text-decoration:underline;text-underline-offset:5px}

/* 1 menu */
.sv-top{position:relative;height:100svh;min-height:600px;overflow:hidden;display:flex;align-items:flex-end}
.sv-top .pics{position:absolute;inset:0 0 0 36%}
.sv-top .pics img{position:absolute;inset:0;clip-path:inset(0 0 0 100%);transform:scale(1.1);transition:clip-path 0s .8s,transform 0s .8s}
.sv-top .pics img.on{z-index:1;clip-path:inset(0);transform:none;transition:clip-path .8s var(--ease),transform 1.3s var(--ease)}
.sv-top .pics::after{content:'';position:absolute;z-index:2;inset:0;background:linear-gradient(90deg,#000,rgba(0,0,0,.45) 26%,transparent 56%)}
.sv-top .tx{position:relative;z-index:3;width:100%;padding:100px var(--pad) clamp(28px,6vh,60px)}
.sv-top h1{max-width:9em;margin-bottom:clamp(20px,4vh,44px)}
.sv-top ul{width:fit-content}
.sv-top li button{display:block;padding:clamp(3px,.6vh,7px) 0;font-size:clamp(20px,min(2.3vw,3.9vh),34px);font-weight:700;line-height:1.2;letter-spacing:-.02em;font-stretch:78%;opacity:.6;transition:font-stretch .6s var(--ease),opacity .3s}
.sv-top li.on button{font-stretch:110%;opacity:1}

/* 2 scenes */
.sv-scenes{position:relative}
.sv-scenes .sc{position:sticky;top:0;min-height:100svh;background:#000;overflow:hidden}
.sv-scenes .in{min-height:100svh;display:grid;grid-template-columns:1fr 1fr}
.sv-scenes .ph{position:relative;overflow:hidden}
.sv-scenes .ph img{position:absolute;inset:0}
.sv-scenes .flip .ph{order:2}
.sv-scenes .tx{align-self:center;padding:96px clamp(28px,6vw,110px);display:grid;gap:18px;justify-items:start}
.sv-scenes h2{--w:106;font-stretch:calc(var(--w)*1%)}
.sv-scenes .tx>p{font-size:clamp(17px,1.35vw,20px);max-width:32em}
.sv-scenes .tx ul{width:100%;max-width:420px;margin:8px 0 12px}
.sv-scenes li{padding:10px 0;border-top:1px solid rgba(255,255,255,.35)}
.sv-scenes li:last-child{border-bottom:1px solid rgba(255,255,255,.35)}
.sv-end{z-index:1;background:#000}
.sv-end p{max-width:34em;margin:18px 0 28px;font-size:clamp(17px,1.35vw,20px)}

@media (max-width:899px){
  .sv-top .pics{inset:0}
  .sv-top .pics::after{background:linear-gradient(to top,rgba(0,0,0,.94),rgba(0,0,0,.72) 48%,rgba(0,0,0,.05) 78%)}
  .sv-scenes .in{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto}
  .sv-scenes .ph{min-height:36svh}
  .sv-scenes .flip .ph{order:0}
  .sv-scenes .tx{padding:24px var(--pad) 32px;gap:10px;width:100%}
  .sv-scenes .tx ul{display:flex;flex-wrap:wrap;gap:4px 18px;margin:2px 0 8px;max-width:none}
  .sv-scenes li,.sv-scenes li:last-child{border:0;padding:0;opacity:.85}
}
@media (prefers-reduced-motion:reduce){.sv *{transition-duration:.01s!important;transition-delay:0s!important}}
`;