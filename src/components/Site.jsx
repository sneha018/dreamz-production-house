/* Shared by every page: top bar, footer, headline motion and the base styles. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, prefersReducedMotion, scrollToId } from '../lib/gsap.js';
import { BRAND } from '../data/content.js';

/* ───────────── helpers ───────────── */
export const pad = (n) => String(n).padStart(2, '0');
export const thumb = (u) => u.replace('w=1600', 'w=900');
export const enquire = (service = '') => {
  window.dispatchEvent(new CustomEvent('dz:enquire', { detail: service }));
  scrollToId('contact');
};

/* Headline that stretches from condensed to wide as it scrolls in (Archivo width axis). */
export function Stretch({ lines, className = '' }) {
  const r = useRef(null);
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.ln', r.current).forEach((ln, k) =>
        gsap.fromTo(ln, { '--w': 70 }, { '--w': 104, ease: 'none', scrollTrigger: { trigger: r.current, start: `top ${98 - k * 8}%`, end: `top ${48 - k * 8}%`, scrub: 0.5 } }));
    }, r);
    return () => ctx.revert();
  }, []);
  return <h2 className={`dz-h2 ${className}`} ref={r}>{lines.map((l) => <span className="ln" key={l}>{l} </span>)}</h2>;
}

/* ───────────── top bar + full-screen menu ─────────────
   Plain links, so it works with or without react-router. On the home page, section links scroll. */
const LINKS = [['/about', 'About'], ['/#services', 'Divisions'], ['/#shows', 'Shows'], ['/#casting', 'Casting'], ['/#frames', 'Gallery'], ['/#contact', 'Contact']];
export function TopBar({ page = 'home' }) {
  const bar = useRef(null);
  const btn = useRef(null);
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const st = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => {
      const past = s.scroll() > window.innerHeight * 0.8;
      bar.current?.classList.toggle('past', past);
      bar.current?.classList.toggle('away', past && s.direction === 1);
    } });
    return () => st.kill();
  }, []);
  useEffect(() => {
    if (!menu) return;
    window.__lenis?.stop?.();
    const key = (e) => { if (e.key === 'Escape') { setMenu(false); btn.current?.focus(); } };
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('keydown', key); window.__lenis?.start?.(); };
  }, [menu]);
  const go = (href) => (e) => {
    setMenu(false);
    const id = href === '/' ? 'top' : href.split('#')[1];
    if (page !== 'home' || !id) return;
    e.preventDefault();
    window.__lenis?.start?.();
    scrollToId(id);
  };
  const links = LINKS.map(([href, n]) => <a key={href} href={href} onClick={go(href)} aria-current={href === `/${page}` ? 'page' : undefined}>{n}</a>);
  return (
    <header className={`dz-top ${menu ? 'open' : ''} ${page !== 'home' ? 'named' : ''}`} ref={bar}>
      <a className="nm" href="/" onClick={go('/')}>Dreamz Production House</a>
      <nav className="lk" aria-label="Main">{links}</nav>
      <button className="mn" ref={btn} onClick={() => setMenu(!menu)} aria-expanded={menu} aria-controls="dz-menu">{menu ? 'Close' : 'Menu'}</button>
      <nav className="dz-menu" id="dz-menu" aria-label="Menu">{links}</nav>
    </header>
  );
}

export function Footer() {
  return (
      <footer className="dz-end">
        <span>© {BRAND.since}–{new Date().getFullYear()} {BRAND.name}</span>
        <span className="so">{BRAND.socials.map((s) => <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer">{s.name}</a>)}</span>
        <button onClick={() => scrollToId('top')}>Back to top</button>
      </footer>
  );
}

/* ───────────── styles ───────────── */
export const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,300..900&display=swap');
.dz{--pad:clamp(18px,3.4vw,56px);--ease:cubic-bezier(.7,0,.15,1);--w:100;
  font-family:'Archivo',system-ui,sans-serif;font-size:16px;line-height:1.6;background:#000;color:#fff;overflow-x:clip;-webkit-font-smoothing:antialiased}
.dz :where(*,*::before,*::after){box-sizing:border-box}
.dz :where(h1,h2,h3,p,figure,ul,ol,dl,dd){margin:0;padding:0}
.dz :where(ul,ol){list-style:none}
.dz :where(a){color:inherit;text-decoration:none}
.dz :where(img){display:block;width:100%;height:100%;object-fit:cover;object-position:50% 22%}
.dz :where(button,input,select,textarea){font:inherit;color:inherit}
.dz :where(button){background:none;border:0;padding:0;cursor:pointer;text-align:inherit}
.dz ::selection{background:#808080;color:#fff}
.dz :focus-visible{outline:2px solid currentColor;outline-offset:4px}
.dz-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.dz-sec{position:relative;padding:clamp(64px,7.5vw,116px) var(--pad)}
.dz-black{background:#000;color:#fff}
.dz-white{background:#fff;color:#000}
.dz .dz-h2{font-weight:700;font-size:clamp(30px,3.5vw,50px);line-height:1.08;letter-spacing:-.025em}
.dz-h2 .ln{--w:104;display:block;white-space:nowrap;font-stretch:calc(var(--w)*1%)}
.dz .lead{font-size:clamp(18px,1.4vw,21px);line-height:1.5;text-wrap:pretty}
.dz-row{display:flex;flex-wrap:wrap;gap:10px}
.dz .dz-btn{display:inline-block;width:fit-content;--fg:#fff;--bg:#000;position:relative;isolation:isolate;overflow:hidden;padding:14px 24px;border:1px solid var(--fg);color:var(--fg);font-weight:600;font-size:15px;line-height:1.3;transition:color .4s var(--ease)}
.dz .dz-white .dz-btn{--fg:#000;--bg:#fff}
.dz .dz-btn::before{content:'';position:absolute;inset:-1px;z-index:-1;background:var(--fg);transform:scaleX(0);transform-origin:0 50%;transition:transform .45s var(--ease)}
.dz .dz-btn.solid{color:var(--bg)}
.dz .dz-btn.solid::before{transform:none;transform-origin:100% 50%}
@media (hover:hover){
  .dz .dz-btn:hover{color:var(--bg)}.dz .dz-btn:hover::before{transform:none}
  .dz .dz-btn.solid:hover{color:var(--fg)}.dz .dz-btn.solid:hover::before{transform:scaleX(0)}
}
.dz .dz-link{font-weight:600;border-bottom:1px solid currentColor;padding:6px 0 2px}

/* intro */
.dz-intro{position:fixed;inset:0;z-index:200;display:grid;grid-template-columns:repeat(7,1fr);overflow:hidden}
.dz-intro i{background:#000;margin-right:-1px}
.dz-intro b{position:absolute;inset:0;display:grid;place-items:center;font-weight:800;font-size:clamp(40px,5vw,72px);letter-spacing:-.035em;font-stretch:calc(var(--w)*1%)}

/* top bar */
.dz-top{position:fixed;inset:0 0 auto;z-index:120;height:60px;padding:0 var(--pad);display:flex;align-items:center;justify-content:space-between;color:#fff;transition:transform .5s var(--ease),background-color .3s}
.dz-top.past,.dz-top.open{background:#000}
.dz-top .nm{opacity:0;visibility:hidden;transition:opacity .3s,visibility .3s}
.dz-top.past .nm,.dz-top.open .nm,.dz-top.named .nm{opacity:1;visibility:visible}
.dz-top.away:not(.open):not(:focus-within){transform:translateY(-101%)}
.dz-top :is(a,button){display:inline-flex;align-items:center;font-size:15px;font-weight:500;min-height:44px}
.dz-top .nm{font-weight:700}
.dz-top .lk{display:flex;gap:28px}
.dz-top .lk a{background:linear-gradient(#fff,#fff) 0 calc(50% + 12px)/0 1px no-repeat;transition:background-size .4s var(--ease)}
.dz-top .lk :is(a:hover,a[aria-current]){background-size:100% 1px}
.dz-top .mn{display:none}
.dz-menu{position:fixed;inset:60px 0 auto;height:calc(100dvh - 60px);background:#fff;color:#000;padding:28px var(--pad);display:none;flex-direction:column;justify-content:space-evenly;clip-path:inset(0 0 100% 0);visibility:hidden;transition:clip-path .6s var(--ease),visibility 0s .6s}
.dz-top.open .dz-menu{clip-path:inset(0);visibility:visible;transition:clip-path .6s var(--ease)}
.dz-top .dz-menu a{font-weight:750;font-size:32px;letter-spacing:-.025em;line-height:1.1}

/* 1 hero */
.dz-hero{position:relative;isolation:isolate;height:100svh;min-height:560px;padding:0 var(--pad);display:flex;flex-direction:column;justify-content:flex-end;background:#000;overflow:hidden}
.dz-hero::after{content:'';position:absolute;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(rgba(0,0,0,.5),transparent 18%),linear-gradient(to top,rgba(0,0,0,.85),rgba(0,0,0,.4) 36%,transparent 68%),linear-gradient(90deg,rgba(0,0,0,.5),transparent 55%)}
.dz-melt{position:absolute;inset:0;z-index:-2}
.dz-melt img,.dz-melt canvas{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity 1.2s}
.dz-melt .on{opacity:1}
.dz-hero__tx{display:grid;gap:14px;justify-items:start}
.dz-hero h1{font-size:clamp(34px,4.4vw,64px);font-weight:700;line-height:1.04;letter-spacing:-.025em;max-width:12em;text-wrap:balance}
.dz-hero__tx p{font-size:clamp(16px,1.3vw,19px);max-width:44ch;text-wrap:pretty}
.dz-hero__tx .dz-row{margin-top:10px}
.dz-hero .dz-btn:not(.solid){background:rgba(0,0,0,.35)}
.dz-now{display:flex;justify-content:flex-end;gap:20px;position:absolute;right:var(--pad);bottom:104px}
.dz-now .nm{display:none}
.dz-now .pz{min-height:44px;font-size:15px}
.dz-tabs{display:grid;grid-template-columns:repeat(7,1fr);gap:14px;margin-top:40px}
.dz-tabs button{position:relative;padding:14px 0 26px;font-size:15px;font-weight:500;line-height:1.3;display:flex;align-items:flex-start}
.dz-tabs button::before,.dz-tabs i{content:'';position:absolute;left:0;right:0;top:0;height:2px;background:#fff}
.dz-tabs button::before{opacity:.4}
.dz-tabs i{transform:scaleX(0);transform-origin:0 50%}
.dz-tabs .on i{transform:none}
.dz-hero.play .dz-tabs .on i{animation:dz-fill 6s linear}
@keyframes dz-fill{from{transform:scaleX(0)}}
.dz-tabs .on{font-weight:700}

/* 2 about */
.dz-about .wide{margin:clamp(32px,4vw,60px) calc(var(--pad)*-1);height:min(84vh,56vw);overflow:hidden;display:grid;grid-template-columns:repeat(7,1fr)}
.dz-about .sl{position:relative;overflow:hidden;margin-right:-1px;will-change:transform}
.dz-about .sl img{position:absolute;top:0;max-width:none}
.dz-about__grid{display:grid;grid-template-columns:7fr 4fr;gap:clamp(40px,9vw,160px)}
.dz-about .tx{display:grid;gap:24px;align-content:start}
.dz-about .tx p{max-width:34em}
.dz-stats>div{display:flex;justify-content:space-between;align-items:baseline;gap:20px;padding:12px 0;border-top:1px solid rgba(255,255,255,.35)}
.dz-stats dd{font-weight:700;font-size:clamp(26px,2.2vw,34px);line-height:1.1;letter-spacing:-.03em;font-variant-numeric:tabular-nums}

/* 3 runway */
.dz-run{position:relative;height:100svh;min-height:600px;background:#000;color:#fff;overflow:hidden}
.dz-stage{position:absolute;inset:0;perspective:1000px;perspective-origin:67% 44%}
.dz-world{position:absolute;left:67%;top:50%;width:0;height:0;transform-style:preserve-3d;will-change:transform}
.dz-look{--lw:min(27vw,56vh);position:absolute;width:var(--lw);height:calc(var(--lw)*1.42);left:calc(var(--lw)/-2);top:calc(var(--lw)*-.71);transform:translate3d(calc(var(--side)*11vw),0,var(--z)) rotateY(calc(var(--side)*-9deg));overflow:hidden}
.dz-lamp{position:absolute;width:9px;height:9px;border-radius:50%;background:#fff;box-shadow:0 0 18px 5px rgba(255,255,255,.55);transform:translate3d(calc(var(--side)*27vw),44vh,var(--z))}
.dz-list{position:absolute;z-index:2;left:var(--pad);top:50%;transform:translateY(-50%);width:min(40vw,520px)}
.dz-list .t{display:block;width:100%;padding:3px 0;font-weight:700;font-size:clamp(19px,1.7vw,25px);line-height:1.3;letter-spacing:-.015em;font-stretch:80%;opacity:.6;transition:font-stretch .6s var(--ease),opacity .4s}
.dz-list .t:hover{opacity:1}
.dz-list .on .t{font-stretch:108%;opacity:1}
.dz .bd{display:grid;grid-template-rows:0fr;visibility:hidden;transition:grid-template-rows .6s var(--ease),visibility 0s .6s}
.dz .on>.bd{grid-template-rows:1fr;visibility:visible;transition:grid-template-rows .6s var(--ease)}
.dz .bd>div{overflow:hidden;min-height:0}
.dz-list .bd p{max-width:42ch;padding-top:8px}
.dz-list .bd .tg{opacity:.7;font-size:15px}
.dz-list .bd .dz-btn{margin:16px 0 20px}
.dz-run.flat .dz-stage img{position:absolute;right:var(--pad);top:10%;width:38vw;height:80%}

/* 4 shows */
.dz-shows{isolation:isolate}
.dz-shows__bg{position:absolute;inset:0 0 0 46%;z-index:-1}
.dz-shows__bg>div{position:sticky;top:0;height:100svh;max-height:100%;overflow:hidden}
.dz-shows__bg img{position:absolute;inset:0;opacity:0;transform:scale(1.08);transition:opacity .9s,transform 1.8s var(--ease)}
.dz-shows__bg img.on{opacity:1;transform:none}
.dz-shows__bg>div::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#000,rgba(0,0,0,.6) 18%,transparent 55%),linear-gradient(#000,transparent 16%,transparent 84%,#000)}
.dz-seas,.dz-other{position:relative;max-width:min(50vw,860px)}
.dz-seas{margin-top:clamp(36px,4.4vw,68px);border-bottom:1px solid #fff}
.dz-sea{border-top:1px solid #fff}
.dz-sea h3{font:inherit}
.dz-sea h3 button{width:100%;display:flex;justify-content:space-between;align-items:center;gap:24px;padding:18px 0}
.dz-sea h3 button:focus-visible{outline-offset:-2px}
.dz-sea .c{font-weight:700;font-size:clamp(22px,2.3vw,34px);line-height:1.2;letter-spacing:-.02em;font-stretch:80%;transition:font-stretch .7s var(--ease)}
.dz-sea.on .c{font-stretch:110%}
@media (hover:hover){.dz-sea h3 button:hover .c{font-stretch:95%}.dz-sea.on h3 button:hover .c{font-stretch:110%}}
.dz-sea .m{flex:none;text-align:right;line-height:1.35}
.dz-sea .in{display:grid}
.dz-sea .tx{padding:4px 0 24px}
.dz-sea .tx p{max-width:38ch}
.dz-sea .tx .dz-btn{margin-top:22px}
.dz-sea .ph{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:0 0 28px}
.dz-sea .ph figure{aspect-ratio:3/4;overflow:hidden;clip-path:inset(100% 0 0 0);transition:clip-path .8s var(--ease)}
.dz-sea.on .ph figure{clip-path:inset(0)}
.dz-sea.on .ph figure:nth-child(2){transition-delay:.1s}.dz-sea.on .ph figure:nth-child(3){transition-delay:.2s}
.dz-other{margin-top:clamp(48px,6vw,88px);display:grid;gap:18px}
.dz-other h3{font-size:20px;font-weight:600;line-height:1.3}
.dz-other li{display:flex;justify-content:space-between;gap:24px;padding:12px 0;border-top:1px solid rgba(255,255,255,.35)}
.dz-other li span+span{opacity:.7;text-align:right}

/* 5 casting */
.dz-cast{isolation:isolate;overflow:hidden}
.dz-glow{position:absolute;inset:0;z-index:-1;overflow:hidden;opacity:.6;-webkit-mask-image:linear-gradient(transparent,#000 30%,#000 70%,transparent);mask-image:linear-gradient(transparent,#000 30%,#000 70%,transparent)}
.dz-glow>div{position:absolute;right:-6%;top:0;width:12%;height:18%;transform:scale(6);transform-origin:100% 0;filter:blur(18px)}
.dz-glow img{position:absolute;inset:0;opacity:0;transition:opacity .9s}
.dz-glow img.on{opacity:1}
.dz-cast{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:clamp(32px,5vw,90px);align-items:center}
.dz-cast .lead{max-width:30em;margin:20px 0 28px}
.dz-faces{position:relative;aspect-ratio:3/4;max-height:84vh;width:100%;overflow:hidden;background:#000;touch-action:pan-y;cursor:ew-resize}
.dz-faces img{position:absolute;inset:0;visibility:hidden}
.dz-faces img.on{visibility:visible}
.dz-faces .tk{position:absolute;left:14px;right:14px;bottom:14px;display:flex;gap:6px}
.dz-faces .tk i{flex:1;height:3px;background:#fff;opacity:.35}
.dz-faces .tk i.on{opacity:1}

/* 6 process */
.dz-proc{display:grid;grid-template-columns:4fr 8fr;gap:clamp(32px,5vw,80px)}
.dz-proc .hd{position:sticky;top:100px;align-self:start}
.dz-proc h2{font-size:clamp(30px,3.5vw,50px);font-weight:700;line-height:1.08;letter-spacing:-.025em;margin-bottom:16px}
.dz-proc .hd p{max-width:32ch;opacity:.8}
.dz-proc .hd img{margin-top:28px;aspect-ratio:4/3;height:auto}
.dz-step{--w:108;--l:1;position:relative;display:grid;grid-template-columns:clamp(36px,5vw,80px) 1fr;align-items:baseline;padding:clamp(22px,2.4vw,36px) 0}
.dz-step::before{content:'';position:absolute;inset:0 0 auto;height:1px;background:#fff;transform:scaleX(var(--l));transform-origin:0 50%}
.dz-step h3{font-weight:700;font-size:clamp(21px,1.9vw,28px);line-height:1.2;letter-spacing:-.02em;font-stretch:calc(var(--w)*1%)}
.dz-step p{grid-column:2;max-width:48ch;margin-top:8px;opacity:.8}

/* 7 gallery */
.dz-grid{margin-top:clamp(32px,4vw,60px);display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:clamp(150px,19vw,340px);grid-auto-flow:dense;gap:6px}
.dz-grid button{overflow:hidden;background:#000}
.dz-grid .tall{grid-row:span 2}
.dz-grid img{transition:transform .9s var(--ease)}
@media (hover:hover){.dz-grid button:hover img{transform:scale(1.07)}}
.dz-lb{position:fixed;inset:0;z-index:180;background:#000;color:#fff;display:grid;grid-template-rows:minmax(0,1fr) auto}
.dz-lb>img{object-fit:contain;min-height:0;padding:20px 20px 0}
.dz-lb .ct{display:flex;gap:28px;align-items:center;padding:12px var(--pad)}
.dz-lb .ct span{margin-right:auto;font-variant-numeric:tabular-nums}
.dz-lb .ct button{min-height:44px;font-weight:600}

/* 8 contact */
.dz-contact{padding-bottom:18px}
.dz-contact .gr{margin-top:clamp(36px,4.4vw,68px);display:grid;grid-template-columns:5fr 7fr;gap:clamp(40px,8vw,140px)}
.dz-info{display:grid;gap:22px;align-content:start}
.dz-info dt{opacity:.7}
.dz-info dd{font-size:18px;line-height:1.5}
.dz-info a{display:block;width:fit-content;overflow-wrap:anywhere}
.dz-info a:hover{text-decoration:underline;text-underline-offset:5px;text-decoration-thickness:1px}
.dz-form{padding:clamp(20px,3vw,44px);display:grid;grid-template-columns:1fr 1fr;gap:26px 28px}
.dz-form .fld:nth-of-type(1),.dz-form .fld:nth-of-type(5),.dz-form .ft{grid-column:1/-1}
.dz-form .fld:nth-of-type(4){grid-column:1/-1}
.fld label{display:block;font-weight:600}
.fld input,.fld textarea,.fld select{width:100%;background:transparent;border:0;border-bottom:1px solid rgba(0,0,0,.55);border-radius:0;padding:9px 0;font-size:17px;line-height:1.4;resize:vertical;outline:0;transition:border-color .2s,box-shadow .2s}
.fld :is(input,textarea,select):focus{border-color:#000;box-shadow:0 1px 0 #000}
.fld small{display:block;font-size:15px;margin-top:8px;font-weight:600}
.fld.bad input{border-bottom-width:3px;border-color:#000}
.dz-form .ft{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center}
.dz-end{margin:clamp(64px,8vw,120px) 0 10px;display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px 28px}
.dz-end .so{display:flex;flex-wrap:wrap;gap:22px}
.dz-end :is(a,button):hover{text-decoration:underline;text-underline-offset:5px}

@media (max-width:899px){
  .dz-top .lk{display:none}.dz-top .mn{display:block;font-weight:700}.dz-menu{display:flex}
  .dz-hero::after{background:linear-gradient(rgba(0,0,0,.45),transparent 16%),linear-gradient(to top,rgba(0,0,0,.92),rgba(0,0,0,.66) 42%,transparent 66%)}
  .dz-now{position:static;justify-content:space-between;align-items:center;margin-top:26px}
  .dz-now .nm{display:block;min-height:44px;font-size:18px;font-weight:700;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:6px;animation:dz-wide .9s .5s var(--ease) both}
  @keyframes dz-wide{from{font-stretch:62%;opacity:0}to{font-stretch:108%;opacity:1}}
  .dz-tabs{margin-top:0;gap:6px;padding-bottom:10px}
  .dz-tabs button{height:44px;padding:0}
  .dz-tabs button::before,.dz-tabs i{top:20px}
  .dz-tabs span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  .dz-about .wide{height:110vw;max-height:74vh}
  .dz-about__grid,.dz-proc,.dz-cast,.dz-contact .gr{grid-template-columns:minmax(0,1fr)}
  .dz-stage{perspective-origin:50% 32%}
  .dz-world{left:50%;top:35%}
  .dz-look{--lw:min(56vw,34vh);transform:translate3d(calc(var(--side)*13vw),0,var(--z)) rotateY(calc(var(--side)*-7deg))}
  .dz-lamp{transform:translate3d(calc(var(--side)*46vw),27vh,var(--z))}
  .dz-list{top:auto;bottom:0;left:0;width:100%;transform:none;height:38%;padding:0 var(--pad)}
  .dz-list li{position:absolute;inset:0 var(--pad) auto;opacity:0;visibility:hidden}
  .dz-list li.on{opacity:1;visibility:visible;transition:opacity .4s}
  .dz-list .t{font-size:24px}
  .dz-list .bd p{font-size:16px;line-height:1.45}
  .dz-run.flat{height:auto;min-height:0;padding:80px var(--pad)}
  .dz-run.flat .dz-stage{position:relative;height:60vw}
  .dz-run.flat .dz-stage img{position:static;width:100%;height:100%}
  .dz-run.flat .dz-list{position:static;height:auto;padding:24px 0 0}
  .dz-run.flat .dz-list li{position:static;opacity:1;visibility:visible}
  .dz-seas,.dz-other{max-width:none}
  .dz-shows{padding-top:0}
  .dz-shows__bg{position:relative;inset:auto;margin:0 calc(var(--pad)*-1) -40px;height:118vw;max-height:76vh}
  .dz-shows__bg>div{position:absolute;inset:0;height:auto}
  .dz-shows__bg>div::after{background:linear-gradient(#000,transparent 14%,transparent 55%,#000)}
  .dz-glow>div{right:0;top:40%}
  .dz-sea .m{font-size:15px}
      .dz-proc .hd{position:static}
  .dz-grid{grid-template-columns:1fr 1fr;grid-auto-rows:46vw}
}
@media (max-width:560px){.dz-form{grid-template-columns:minmax(0,1fr)}.dz-other li{flex-direction:column;gap:2px}.dz-other li span+span{text-align:left}}
@media (prefers-reduced-motion:reduce){.dz *,.dz *::before,.dz *::after{transition-duration:.01s!important;transition-delay:0s!important;animation:none!important}}
`;