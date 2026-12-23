import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../lib/gsap.js';
import { IMG, SHOW, BRAND, STATS, DIVISIONS } from '../data/content.js';

const thumb = (u) => u.replace('w=1600', 'w=900');
const shots = (...ids) => ids.map((n) => SHOW[n]).filter(Boolean);

/* ───────────── content ───────────── */
const STORY = [
  {
    img: SHOW[3] || IMG.runwayWhite,
    title: 'More than a media house',
    text: ['Dreamz is a creative hub where ideas take flight. We turn dreams into visuals and emotions into stories that stay with people.', 'It can be a runway, a film or a thirty-second ad. The story always comes first.'],
  },
  {
    img: IMG.filmmaker,
    title: 'How it started',
    text: ['Sharad Chaudhary founded Dreamz in Delhi in 2015. It was a small venture with a big ambition: to bridge the gap between imagination and reality.', 'The people behind it came from filmmaking, screenwriting, editing and animation. They believed a good story can cross any language, culture or border.'],
  },
  {
    img: SHOW[6] || IMG.portraitBlazer,
    title: 'Why the name Dreamz',
    text: ['Every story begins with a dream. Dedication and creativity bring it to life.', 'So we look for stories rooted in human emotion, social relevance and cinematic excellence.'],
  },
];

/* These replace the text from content.js for the matching division. The others keep their own text. */
const TEXT = [
  [/movie|film/i, 'The complete filmmaking process, from script development to post-production.'],
  [/web/i, 'High-quality episodic stories for OTT platforms and today’s digital audience.'],
  [/\bad\b|advert/i, 'Brand stories that connect businesses with their customers.'],
];
const about = (d) => TEXT.find(([re]) => re.test(d.title))?.[1] || d.text;

const ALSO = [
  ['Short films', 'Personal journeys, unique cultures and socially conscious themes.'],
  ['Documentaries', 'In-depth research on real lives, education, environment and human rights.'],
  ['Music videos', 'Striking visuals for independent artists.'],
  ['Animation and VFX', 'Imagined worlds for fiction and for brands.'],
];

/* ───────────── 1 · hero: a full-screen wall of show photos, columns run in opposite directions ───────────── */
const WALL = [shots(1, 7, 13, 4), shots(5, 10, 2, 15), shots(8, 3, 14, 6), shots(12, 16, 9, 1), shots(4, 18, 6, 10)];
function Wall() {
  const root = useRef(null);
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const far = (c) => -(c.offsetHeight - window.innerHeight);
      gsap.utils.toArray('.col').forEach((c, k) => {
        const up = k % 2 === 0;
        gsap.fromTo(c, { y: () => (up ? 0 : far(c)) }, { y: () => (up ? far(c) : 0), ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.6, invalidateOnRefresh: true } });
        gsap.fromTo(c.firstChild, { yPercent: up ? 100 : -100 }, { yPercent: 0, duration: 1.5, delay: 0.1 + k * 0.08, ease: 'power4.inOut' });
      });
      gsap.fromTo('.tx > *', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9, delay: 1.2, stagger: 0.12, ease: 'power3.out' });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <section className="ab-hero" id="top" ref={root}>
      <div className="fr">
        <div className="wall" aria-hidden="true">
          {WALL.map((c, k) => <div className="col" key={k}><div>{c.map((s, i) => <span key={i}><img src={thumb(s)} alt="" decoding="async" /></span>)}</div></div>)}
        </div>
        <div className="tx">
          <h1>Every story begins with a dream</h1>
          <p>Dreamz Production House brings it to the stage and the screen.</p>
        </div>
      </div>
    </section>
  );
}

/* ───────────── 2 · story: the photo stays, and changes with the part you are reading ───────────── */
function Story() {
  const root = useRef(null);
  const [on, setOn] = useState(0);
  useEffect(() => {
    const sts = [...root.current.querySelectorAll('.part')].map((e, k) =>
      ScrollTrigger.create({ trigger: e, start: 'top 55%', end: 'bottom 55%', onToggle: (s) => s.isActive && setOn(k) }));
    return () => sts.forEach((s) => s.kill());
  }, []);
  return (
    <section className="ab-story" ref={root}>
      <div className="photo" aria-hidden="true">
        {STORY.map((s, k) => <img key={s.title} src={s.img} alt="" className={k <= on ? 'on' : ''} decoding="async" />)}
      </div>
      <div className="parts">
        {STORY.map((s, k) => (
          <article className={`part ${k === on ? 'on' : ''}`} key={s.title}>
            <img src={thumb(s.img)} alt="" loading="lazy" decoding="async" />
            <h2>{s.title}</h2>
            {s.text.map((t) => <p key={t}>{t}</p>)}
          </article>
        ))}
      </div>
    </section>
  );
}

/* ───────────── 3 · what we do: seven photo tiles ───────────── */
function Work() {
  const root = useRef(null);
  const wide = Math.max(0, DIVISIONS.findIndex((d) => /movie|film/i.test(d.title)));
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.tile').forEach((t, k) => {
        gsap.fromTo(t, { clipPath: k % 2 ? 'inset(0% 0% 100% 0%)' : 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, delay: (k % 4) * 0.08, ease: 'power4.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: t, start: 'top 88%', once: true } });
      });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <section className="ab-sec ab-work" ref={root}>
      <h2>What we do</h2>
      <div className="grid">
        {DIVISIONS.map((d, k) => (
          <a className={`tile ${k === wide ? 'wide' : ''}`} href="/#services" key={d.id}>
            <img src={k === wide ? d.img : thumb(d.img)} alt="" loading="lazy" decoding="async" />
            <span className="cp"><strong>{d.title}</strong><span className="mo"><span>{about(d)}</span></span></span>
          </a>
        ))}
      </div>
      <div className="also">
        <h3>We also make</h3>
        <dl>{ALSO.map(([t, p]) => <div key={t}><dt>{t}</dt><dd>{p}</dd></div>)}</dl>
      </div>
    </section>
  );
}

/* ───────────── 4 · mission ───────────── */
function Mission() {
  const root = useRef(null);
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.bg', { yPercent: -9 }, { yPercent: 9, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.fromTo('h2 span', { opacity: 0.2 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: 'h2', start: 'top 85%', end: 'top 40%', scrub: 0.4 } });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <section className="ab-mission" ref={root}>
      <img className="bg" src={IMG.runwayGroup} alt="" loading="lazy" decoding="async" />
      <div className="tx">
        <h2>{'We are here to touch hearts and spark minds through storytelling.'.split(' ').map((w, k) => <span key={k}>{w} </span>)}</h2>
        <dl>{STATS.map((s) => <div key={s.label}><dd>{s.value.toLocaleString('en-IN')}{s.suffix}</dd><dt>{s.label}</dt></div>)}</dl>
      </div>
    </section>
  );
}

/* ───────────── page (the header comes from Navbar.jsx) ───────────── */
export default function About() {
  useEffect(() => {
    const before = document.title;
    document.title = 'About | Dreamz Production House';
    window.scrollTo(0, 0);
    let alive = true;
    const re = () => alive && ScrollTrigger.refresh();
    window.addEventListener('load', re);
    const t = setTimeout(re, 200);
    document.fonts?.ready?.then(re);
    return () => { alive = false; document.title = before; window.removeEventListener('load', re); clearTimeout(t); };
  }, []);
  return (
    <main className="ab">
      <style>{CSS}</style>
      <Wall />
      <Story />
      <Work />
      <Mission />
      <section className="ab-sec ab-end">
        <h2>Tell us your dream</h2>
        <div className="btns">
          <a className="solid" href="/#contact">Start a project</a>
          <a href={BRAND.modelRegister} target="_blank" rel="noopener noreferrer">Join as talent</a>
        </div>
      </section>
      <footer className="ab-foot">
        <span>© {BRAND.since}–{new Date().getFullYear()} {BRAND.name}</span>
        <span className="so">{BRAND.socials.map((s) => <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer">{s.name}</a>)}</span>
      </footer>
    </main>
  );
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,300..900&display=swap');
.ab{--pad:clamp(18px,3.4vw,56px);--ease:cubic-bezier(.7,0,.15,1);background:#000;color:#fff;font-family:'Archivo',system-ui,sans-serif;font-size:16px;line-height:1.6;overflow-x:clip;-webkit-font-smoothing:antialiased}
.ab,.ab *{box-sizing:border-box}
.ab :where(h1,h2,h3,p,dl,dd){margin:0;padding:0}
.ab :where(img){display:block;width:100%;height:100%;object-fit:cover;object-position:50% 22%}
.ab :where(a){color:inherit;text-decoration:none}
.ab :focus-visible{outline:2px solid #fff;outline-offset:4px}
.ab h1,.ab h2{font-weight:700;line-height:1.08;letter-spacing:-.025em;text-wrap:balance}
.ab h1{font-size:clamp(34px,4.4vw,64px);max-width:11em}
.ab h2{font-size:clamp(28px,3.3vw,48px)}
.ab-sec{padding:clamp(72px,8vw,124px) var(--pad)}

/* 1 hero */
.ab-hero{height:170svh}
.ab-hero .fr{position:sticky;top:0;height:100svh;min-height:480px;overflow:hidden}
.ab-hero .wall{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;height:100%}
.ab-hero .col{height:150svh;will-change:transform}
.ab-hero .col>div{height:100%;display:flex;flex-direction:column;gap:6px}
.ab-hero .col span{flex:1;min-height:0;overflow:hidden}
.ab-hero .col span:nth-child(4){display:none}
.ab-hero .col img{transition:transform 1.2s var(--ease)}
@media (hover:hover){.ab-hero .col span:hover img{transform:scale(1.07)}}
.ab-hero .fr::after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(to top,rgba(0,0,0,.92),rgba(0,0,0,.5) 34%,rgba(0,0,0,.12) 64%,rgba(0,0,0,.4))}
.ab-hero .tx{position:absolute;z-index:1;left:var(--pad);right:var(--pad);bottom:clamp(32px,6vh,64px);display:grid;gap:14px;pointer-events:none}
.ab-hero .tx p{font-size:clamp(16px,1.3vw,19px)}

/* 2 story */
.ab-story{display:grid;grid-template-columns:1fr 1fr}
.ab-story .photo{position:sticky;top:0;height:100svh;overflow:hidden}
.ab-story .photo img{position:absolute;inset:0;clip-path:inset(100% 0 0 0);transform:scale(1.12);transition:clip-path .9s var(--ease),transform 1.4s var(--ease)}
.ab-story .photo img.on{clip-path:inset(0);transform:none}
.ab-story .part{min-height:100svh;display:flex;flex-direction:column;justify-content:center;gap:18px;padding:60px clamp(28px,6.5vw,120px);opacity:.35;transition:opacity .6s}
.ab-story .part.on{opacity:1}
.ab-story .part>img{display:none}
.ab-story .part p{font-size:clamp(17px,1.3vw,20px);line-height:1.6;max-width:33em}

/* 3 work */
.ab-work .grid{margin-top:clamp(28px,3.4vw,52px);display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:clamp(320px,33vw,520px);grid-auto-flow:dense;gap:6px}
.ab-work .tile{position:relative;overflow:hidden;display:block}
.ab-work .tile:focus-visible{outline-offset:-6px}
.ab-work .wide{grid-column:span 2}
.ab-work .tile img{transition:transform 1.1s var(--ease)}
.ab-work .tile::after{content:'';position:absolute;inset:0;background:linear-gradient(to top,rgba(0,0,0,.9),rgba(0,0,0,.35) 38%,transparent 64%)}
.ab-work .cp{position:absolute;z-index:1;left:clamp(14px,1.6vw,26px);right:clamp(14px,1.6vw,26px);bottom:clamp(14px,1.6vw,24px)}
.ab-work strong{display:block;font-size:clamp(19px,1.7vw,25px);line-height:1.2;letter-spacing:-.015em;font-stretch:88%;transition:font-stretch .6s var(--ease)}
.ab-work .mo{display:grid;grid-template-rows:1fr}
.ab-work .mo>span{overflow:hidden;min-height:0;display:block;max-width:36em;line-height:1.45}
@media (hover:hover){
  .ab-work .mo{grid-template-rows:0fr;opacity:0;transition:grid-template-rows .55s var(--ease),opacity .3s}
  .ab-work .tile:is(:hover,:focus-visible) .mo{grid-template-rows:1fr;opacity:1}
  .ab-work .tile:is(:hover,:focus-visible) strong{font-stretch:108%}
  .ab-work .tile:hover img{transform:scale(1.07)}
}
.ab-work .also{margin-top:clamp(48px,6vw,88px);display:grid;gap:22px}
.ab-work h3{font-size:clamp(20px,1.7vw,25px);line-height:1.2;letter-spacing:-.015em}
.ab-work .also dl{display:grid;grid-template-columns:repeat(4,1fr);gap:28px clamp(20px,2.4vw,40px)}
.ab-work .also dl>div{border-top:1px solid rgba(255,255,255,.4);padding-top:14px}
.ab-work dt{font-weight:700}
.ab-work dd{opacity:.82}

/* 4 mission */
.ab-mission{position:relative;min-height:100svh;overflow:hidden;display:flex;align-items:flex-end;isolation:isolate}
.ab-mission .bg{position:absolute;z-index:-2;left:0;top:-12%;height:124%}
.ab-mission::before{content:'';position:absolute;inset:0;background:linear-gradient(#000,transparent 22%),linear-gradient(to top,#000,rgba(0,0,0,.62) 46%,transparent 84%);z-index:-1}
.ab-mission .tx{width:100%;padding:120px var(--pad) clamp(28px,4vw,60px)}
.ab-mission h2{max-width:15em}
.ab-mission dl{margin-top:clamp(36px,5vw,72px);display:flex;flex-wrap:wrap;gap:24px clamp(40px,7vw,110px)}
.ab-mission dl>div{display:flex;flex-direction:column}
.ab-mission dd{font-weight:700;font-size:clamp(28px,2.6vw,38px);line-height:1.15;letter-spacing:-.025em}

/* 5 end */
.ab-end{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:26px}
.ab .btns{display:flex;flex-wrap:wrap;gap:10px}
.ab .btns a{padding:14px 24px;border:1px solid #fff;font-weight:600;font-size:15px;line-height:1.3;transition:background-color .3s,color .3s}
.ab .btns .solid{background:#fff;color:#000}
@media (hover:hover){.ab .btns a:hover{background:#fff;color:#000}.ab .btns .solid:hover{background:#000;color:#fff}}
.ab-foot{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px 28px;padding:26px var(--pad);border-top:1px solid rgba(255,255,255,.35);font-size:15px}
.ab-foot .so{display:flex;flex-wrap:wrap;gap:22px}
.ab-foot a:hover{text-decoration:underline;text-underline-offset:5px}

@media (max-width:899px){
  .ab-hero .wall{grid-template-columns:1fr 1fr}
  .ab-hero .col{height:160svh}
  .ab-hero .col:nth-child(n+3){display:none}
  .ab-hero .col span:nth-child(4){display:block}
  .ab-story{grid-template-columns:minmax(0,1fr);padding-top:8px}
  .ab-story .photo{display:none}
  .ab-story .part{min-height:0;opacity:1;padding:0 var(--pad) 56px;gap:12px}
  .ab-story .part>img{display:block;width:calc(100% + var(--pad)*2);margin:0 calc(var(--pad)*-1) 14px;height:auto;aspect-ratio:4/5;max-width:none}
  .ab-work{padding-top:24px}
  .ab-work .grid{grid-template-columns:1fr 1fr;grid-auto-rows:68vw}
  .ab-work .mo{font-size:14px}
  .ab-work .also dl{grid-template-columns:1fr 1fr}
}
@media (max-width:480px){.ab-work .also dl{grid-template-columns:1fr;gap:18px}}
@media (prefers-reduced-motion:reduce){.ab *{transition-duration:.01s!important}.ab-hero{height:auto}}
`;