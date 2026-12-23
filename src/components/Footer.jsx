import { useEffect, useRef } from 'react';
import { prefersReducedMotion, isTouch, scrollToId } from '../lib/gsap.js';
import { BRAND, DIVISIONS, waLink } from '../data/content.js';

/* One footer for every page. Put it once in App.jsx, after the routes. */
const PAGES = [['/', 'Home'], ['/about', 'About'], ['/services', 'Services'], ['/events', 'Events'], ['/casting', 'Casting'], ['/contact', 'Contact']];
const EMAIL = BRAND.email || 'dreamzproductionhouse@gmail.com';
const MAP = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(BRAND.address)}`;
const LAMPS = 41;
const out = { target: '_blank', rel: 'noopener noreferrer' };

export default function Footer() {
  const root = useRef(null);
  const row = useRef(null);

  /* runway lights: they chase across once, then brighten around the pointer */
  useEffect(() => {
    const lamps = [...row.current.children];
    if (prefersReducedMotion()) return;
    const light = (at, spread = 0.09) => lamps.forEach((l, k) => { const d = k / (LAMPS - 1) - at; l.style.setProperty('--o', (0.22 + 0.78 * Math.exp(-(d * d) / (spread * spread))).toFixed(2)); });
    let raf = 0; let start = 0;
    const chase = (t) => {
      start ||= t;
      const p = (t - start) / 1700;
      light(-0.2 + p * 1.4);
      if (p < 1) raf = requestAnimationFrame(chase);
    };
    light(-1);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); raf = requestAnimationFrame(chase); } }, { threshold: 0.35 });
    io.observe(root.current);
    const el = root.current;
    const mv = (e) => { cancelAnimationFrame(raf); light(e.clientX / window.innerWidth); };
    const lv = () => light(-1);
    if (!isTouch()) { el.addEventListener('pointermove', mv); el.addEventListener('pointerleave', lv); }
    return () => { cancelAnimationFrame(raf); io.disconnect(); el.removeEventListener('pointermove', mv); el.removeEventListener('pointerleave', lv); };
  }, []);

  return (
    <footer className="ft-site" ref={root}>
      <style>{CSS}</style>
      <div className="lamps" ref={row} aria-hidden="true">{Array.from({ length: LAMPS }, (_, k) => <i key={k} />)}</div>
      <div className="cols">
        <div className="br">
          <p className="nm"><b>Dreamz</b> Production House</p>
          <p>Fashion shows, pageants, films, web series, ads, casting and a beauty school, since {BRAND.since}.</p>
          <a className="cta" href="/contact">Start a project</a>
        </div>
        <nav aria-label="Pages"><h2>Pages</h2><ul>{PAGES.map(([h, n]) => <li key={h}><a href={h}>{n}</a></li>)}</ul></nav>
        <nav aria-label="Services"><h2>Services</h2><ul>{DIVISIONS.map((d) => <li key={d.id}><a href={`/services#s-${d.id}`}>{d.title}</a></li>)}</ul></nav>
        <div>
          <h2>Contact</h2>
          <ul>
            {BRAND.phones.map((p) => <li key={p.tel}><a href={`tel:${p.tel}`}>{p.display}</a></li>)}
            <li><a href={waLink('Hi Dreamz, I would like to know more.')} {...out}>WhatsApp</a></li>
            <li><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
            <li><a href={MAP} {...out}>{BRAND.address}</a></li>
          </ul>
        </div>
      </div>
      <div className="end">
        <span>© {BRAND.since}–{new Date().getFullYear()} {BRAND.name}</span>
        <span className="so">{BRAND.socials.map((s) => <a key={s.name} href={s.href} {...out}>{s.name}</a>)}</span>
        <button type="button" onClick={() => (document.getElementById('top') ? scrollToId('top') : window.scrollTo(0, 0))}>Back to top</button>
      </div>
    </footer>
  );
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,300..900&display=swap');
/* the small footers inside the older pages are replaced by this one */
.dz-end,.ab-foot,.cs-foot,.sv-foot{display:none!important}
.ft-site{--p:clamp(18px,3.4vw,56px);--e:cubic-bezier(.7,0,.15,1);position:relative;z-index:1;background:#000;color:#fff;font-family:'Archivo',system-ui,sans-serif;font-size:16px;line-height:1.5;padding:clamp(28px,3vw,44px) var(--p) 22px;-webkit-font-smoothing:antialiased}
.ft-site *{box-sizing:border-box}
.ft-site :where(p,h2,ul){margin:0;padding:0}
.ft-site ul{list-style:none}
.ft-site a{color:inherit;text-decoration:none}
.ft-site button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}
.ft-site :focus-visible{outline:2px solid #fff;outline-offset:4px}
.ft-site .lamps{display:flex;justify-content:space-between;align-items:center;height:26px}
.ft-site .lamps i{--o:.5;width:7px;height:7px;border-radius:50%;background:#fff;opacity:var(--o);box-shadow:0 0 calc(var(--o)*20px) calc(var(--o)*4px) rgba(255,255,255,calc(var(--o)*.55));transition:opacity .25s,box-shadow .25s}
.ft-site .cols{display:grid;grid-template-columns:5fr 2fr 3fr 4fr;gap:40px clamp(24px,4vw,72px);padding:clamp(36px,4.4vw,68px) 0 clamp(44px,5vw,80px)}
.ft-site .nm{font-size:clamp(22px,2vw,30px);line-height:1.15;letter-spacing:-.025em;font-stretch:84%;font-weight:500;margin-bottom:14px}
.ft-site .nm b{font-weight:800;font-stretch:112%}
.ft-site .br p{max-width:25em}
.ft-site .cta{display:inline-block;margin-top:24px;background:#fff;color:#000;border:1px solid #fff;padding:13px 22px;font-weight:700;font-size:15px;transition:background-color .3s,color .3s}
.ft-site h2{font-size:16px;font-weight:700;line-height:1.5;margin-bottom:10px}
.ft-site li a{display:inline-block;padding:5px 0;opacity:.82;overflow-wrap:anywhere;transition:opacity .25s}
.ft-site .end{display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px 28px;padding-top:20px;border-top:1px solid rgba(255,255,255,.35);font-size:15px}
.ft-site .so{display:flex;flex-wrap:wrap;gap:6px 22px}
@media (hover:hover){.ft-site li a:hover{opacity:1;text-decoration:underline;text-underline-offset:5px}.ft-site .cta:hover{background:#000;color:#fff}.ft-site .end :is(a,button):hover{text-decoration:underline;text-underline-offset:5px}}
@media (max-width:899px){.ft-site .cols{grid-template-columns:1fr 1fr}.ft-site .br,.ft-site .cols>div:last-child{grid-column:1/-1}.ft-site .lamps i:nth-child(even){display:none}}
`;