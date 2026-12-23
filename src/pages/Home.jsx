import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, prefersReducedMotion, scrollToId } from '../lib/gsap.js';
import { IMG, SHOW, BRAND, waLink, STATS, DIVISIONS, SEASONS, OTHER_SHOWS, PROCESS } from '../data/content.js';

/* ───────────── helpers ───────────── */
const pad = (n) => String(n).padStart(2, '0');
const thumb = (u) => u.replace('w=1600', 'w=900');
/* opens the Contact page with this service already chosen */
const ask = (service) => `/contact?service=${encodeURIComponent(service)}`;

/* Headline that stretches from condensed to wide as it scrolls in (Archivo width axis). */
function Stretch({ lines, className = '' }) {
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

/* ───────────── intro: seven blades open on the hero ───────────── */
function Intro() {
  const root = useRef(null);
  useLayoutEffect(() => {
    const el = root.current;
    /* no intro when a link from another page opens a section, e.g. /#contact */
    if (prefersReducedMotion() || window.location.hash) { el.style.display = 'none'; return; }
    window.__lenis?.stop?.();
    const ctx = gsap.context(() => {
      gsap.timeline({ onComplete: () => { el.style.display = 'none'; window.__lenis?.start?.(); } })
        .fromTo('b', { '--w': 62 }, { '--w': 125, duration: 0.9, ease: 'power3.inOut' })
        .to('b', { opacity: 0, duration: 0.2 })
        .to('i', { yPercent: (k) => (k % 2 ? 101 : -101), duration: 0.9, ease: 'power4.inOut', stagger: 0.05 }, '<');
    }, root);
    return () => { ctx.revert(); window.__lenis?.start?.(); };
  }, []);
  return <div className="dz-intro" ref={root} aria-hidden="true">{DIVISIONS.map((d) => <i key={d.id} />)}<b>Dreamz</b></div>;
}

/* ───────────── 1 · hero: one full-screen photo that melts into the next, like a dream ───────────── */
const VERT = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const FRAG = `precision highp float;varying vec2 v;
uniform sampler2D a,b,la,lb;uniform vec2 res,sa,sb;uniform float t,p;uniform vec3 rp[10];
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 q){return n(q)*.55+n(q*2.1+7.)*.3+n(q*4.3+3.)*.15;}
/* fill the screen; crop from the bottom first so heads stay in frame */
vec2 cover(vec2 u,vec2 s){float r=res.x/res.y,k=s.x/s.y;vec2 z=r>k?vec2(1.,k/r):vec2(r/k,1.);return vec2((u.x-.5)*z.x+.5,1.-((1.-u.y)*z.y+(1.-z.y)*.14));}
vec3 haze(sampler2D x,vec2 u){vec3 c=vec3(0.);float g=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){vec2 o=vec2(float(i),float(j));float w=exp(-dot(o,o)*.35);c+=texture2D(x,u+o*.05).rgb*w;g+=w;}return c/g;}
vec3 shot(sampler2D x,sampler2D l,vec2 u,vec2 s){
  float r=res.x/res.y,k=s.x/s.y;
  if(r<1.05||k>1.15)return texture2D(x,cover(u,s)).rgb;
  float W=max(.5,k/r),H=W*r/k;
  vec2 q=vec2((u.x-(1.-W))/W,1.-((1.-u.y)/H+(1.-1./H)*.1));
  float e=smoothstep(.0,.42,q.x);
  return mix(haze(l,cover(u,s))*.8,texture2D(x,q).rgb,e);
}
void main(){
  float asp=res.x/res.y;vec2 q=vec2(v.x*asp,v.y);
  vec2 w=vec2(0.);
  for(int i=0;i<10;i++){float age=rp[i].z;if(age<1.6){vec2 d=q-vec2(rp[i].x*asp,rp[i].y);float l=length(d);
    float ring=l-age*.32;w+=d/(l+.001)*sin(ring*46.)*exp(-ring*ring*120.)*(1.-age/1.6)*.011;}}
  vec2 f=vec2(fbm(q*1.7+t*.05),fbm(q*1.7+vec2(5.2,1.3)-t*.05))-.5;
  vec2 base=(v-.5)*.965+.5+w+f*.012;
  float m=smoothstep(0.,1.,clamp(p*1.7-fbm(q*2.2+3.)*.95+.12*p,0.,1.));
  m=p<=0.?0.:(p>=1.?1.:m);
  vec3 ca=shot(a,la,base+f*p*.55,sa);
  vec3 cb=shot(b,lb,base-f*(1.-p)*.55,sb);
  gl_FragColor=vec4(mix(ca,cb,m),1.);
}`;
/* Raw WebGL, no extra library. If WebGL or a cross-origin photo is not available,
   the canvas stays hidden and the plain <img> cross-fade underneath is used. */
function Melt({ images, act }) {
  const cv = useRef(null);
  const api = useRef(null);
  useEffect(() => {
    const c = cv.current;
    if (prefersReducedMotion()) return;
    const gl = c.getContext('webgl', { antialias: false, alpha: false });
    if (!gl) return;
    const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = Object.fromEntries(['a', 'b', 'la', 'lb', 'res', 'sa', 'sb', 't', 'rp'].map((k) => [k, gl.getUniformLocation(pr, k)]));
    /* the attribute and the progress uniform live in different shaders and share the name p */
    const uP = gl.getUniformLocation(pr, 'p');
    gl.uniform1i(U.a, 0); gl.uniform1i(U.b, 1); gl.uniform1i(U.la, 2); gl.uniform1i(U.lb, 3);

    const tex = [];
    let dead = false; let raf = 0; let visible = true; let tween = null;
    const st = { a: -1, b: -1, p: 0, want: 0 };
    const fail = () => { dead = true; cancelAnimationFrame(raf); c.classList.remove('on'); };
    const next = () => {
      if (dead) return;
      const k = st.want;
      if (!tex[k]) return;
      if (st.a < 0) { st.a = st.b = k; c.classList.add('on'); wake(); return; }
      if (tween) { if (k !== st.b) tween.timeScale(2.6); return; }
      if (k === st.a) return;
      st.b = k; st.p = 0;
      tween = gsap.to(st, { p: 1, duration: 1.7, ease: 'power2.inOut', onComplete: () => { tween = null; st.a = st.b; st.p = 0; next(); } });
    };
    images.forEach((src, k) => {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => {
        if (dead) return;
        const make = (img) => {
          const t = gl.createTexture();
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, t);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
          [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([q, v]) => gl.texParameteri(gl.TEXTURE_2D, q, v));
          return t;
        };
        /* a tiny copy of the photo is the soft colour haze behind it */
        const small = document.createElement('canvas');
        small.width = 20; small.height = 20;
        small.getContext('2d').drawImage(im, 0, 0, 20, 20);
        try { tex[k] = { t: make(im), l: make(small), w: im.naturalWidth, h: im.naturalHeight }; } catch { fail(); return; }
        next();
      };
      im.onerror = fail;
      im.src = src;
    });

    const size = () => {
      const d = Math.min(window.devicePixelRatio || 1, 1.5);
      c.width = Math.round(c.clientWidth * d); c.height = Math.round(c.clientHeight * d);
      gl.viewport(0, 0, c.width, c.height);
    };
    size();
    window.addEventListener('resize', size);
    const drops = Array.from({ length: 10 }, () => ({ x: 0, y: 0, at: -9 }));
    const buf = new Float32Array(30);
    let di = 0; let lx = 0; let ly = 0;
    const move = (e) => {
      if (Math.hypot(e.clientX - lx, e.clientY - ly) < 70) return;
      lx = e.clientX; ly = e.clientY;
      const r = c.getBoundingClientRect();
      drops[di++ % 10] = { x: (e.clientX - r.left) / r.width, y: 1 - (e.clientY - r.top) / r.height, at: performance.now() / 1000 };
    };
    const zone = c.closest('section');
    zone.addEventListener('pointermove', move);
    zone.addEventListener('pointerdown', move);
    const draw = () => {
      raf = 0;
      if (dead || !visible || st.a < 0) return;
      const now = performance.now() / 1000;
      const A = tex[st.a]; const B = tex[st.b];
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, A.t);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, B.t);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, A.l);
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, B.l);
      drops.forEach((o, i) => { buf[i * 3] = o.x; buf[i * 3 + 1] = o.y; buf[i * 3 + 2] = now - o.at; });
      gl.uniform2f(U.res, c.width, c.height); gl.uniform2f(U.sa, A.w, A.h); gl.uniform2f(U.sb, B.w, B.h);
      gl.uniform1f(U.t, now % 1000); gl.uniform1f(uP, st.p); gl.uniform3fv(U.rp, buf);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = requestAnimationFrame(draw);
    };
    const wake = () => { if (!raf && !dead) raf = requestAnimationFrame(draw); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); });
    io.observe(c);
    c.addEventListener('webglcontextlost', fail);
    api.current = (k) => { st.want = k; next(); };
    return () => {
      dead = true; api.current = null;
      cancelAnimationFrame(raf); tween?.kill(); io.disconnect();
      window.removeEventListener('resize', size);
      zone.removeEventListener('pointermove', move);
      zone.removeEventListener('pointerdown', move);
      c.removeEventListener('webglcontextlost', fail);
      tex.forEach((x) => { if (x) { gl.deleteTexture(x.t); gl.deleteTexture(x.l); } });
    };
  }, []);
  useEffect(() => { api.current?.(act); }, [act]);
  return (
    <div className="dz-melt" aria-hidden="true">
      {images.map((s, k) => <img key={k} src={s} alt="" className={k === act ? 'on' : ''} decoding="async" />)}
      <canvas ref={cv} />
    </div>
  );
}

const HOLD = 6000;
const HERO_IMGS = DIVISIONS.map((d) => d.img);
function Hero() {
  const [act, setAct] = useState(0);
  const [play, setPlay] = useState(() => !prefersReducedMotion());
  useEffect(() => {
    if (!play) return;
    const t = setTimeout(() => setAct((v) => (v + 1) % DIVISIONS.length), HOLD);
    return () => clearTimeout(t);
  }, [act, play]);
  const d = DIVISIONS[act];
  return (
    <section className={`dz-hero ${play ? 'play' : ''}`} id="top">
      <Melt images={HERO_IMGS} act={act} />
      <div className="dz-hero__tx">
        <h1>Dreamz Production House</h1>
        <p>You bring the dream. We bring the stage, the camera, the cast and the crew.</p>
        <div className="dz-row">
          <a className="dz-btn solid" href="/contact">Start a project</a>
          <button className="dz-btn" onClick={() => scrollToId('casting')}>Join as talent</button>
        </div>
      </div>
      <div className="dz-now">
        <a className="nm" key={d.id} href={ask(d.title)} aria-label={`Enquire about ${d.title}`}>{d.title}</a>
        <button className="pz" onClick={() => setPlay(!play)}>{play ? 'Pause' : 'Play'}</button>
      </div>
      <div className="dz-tabs">
        {DIVISIONS.map((x, k) => (
          <button key={x.id} className={k === act ? 'on' : ''} onClick={() => setAct(k)} aria-pressed={k === act}>
            <i /><span>{x.title}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

/* ───────────── 2 · about ───────────── */
function About() {
  const root = useRef(null);
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.sl').forEach((e, k) =>
        gsap.fromTo(e, { yPercent: (k % 2 ? -1 : 1) * (45 + ((k * 3) % 7) * 9) }, { yPercent: 0, ease: 'power1.out', scrollTrigger: { trigger: '.wide', start: 'top 100%', end: 'top 22%', scrub: 0.5 } }));
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <section className="dz-sec dz-black dz-about" id="about" ref={root}>
      <Stretch lines={['Seven divisions.', 'One team in Delhi.']} />
      <div className="wide" role="img" aria-label="Models on the runway">
        {DIVISIONS.map((d, k) => <div className="sl" key={d.id}><img src={IMG.runwayGroup} alt="" style={{ width: `${DIVISIONS.length * 100}%`, left: `${-k * 100}%` }} /></div>)}
      </div>
      <div className="dz-about__grid">
        <div className="tx">
          <p className="lead">Dreamz Production House has worked from Delhi since 2015. The same team runs fashion shows, pageants, films, web series, ad shoots, casting and a beauty school in Dubai.</p>
          <p>A designer, a brand or a new face comes to us once and finds the stage, the camera, the casting and the crew in one place.</p>
        </div>
        <dl className="dz-stats">
          {STATS.map((s) => <div key={s.label}><dt>{s.label}</dt><dd>{s.value.toLocaleString('en-IN')}{s.suffix}</dd></div>)}
        </dl>
      </div>
    </section>
  );
}

/* ───────────── founder ─────────────
   Put his photo in the public folder as sharad-chaudhary.jpg (a portrait photo, at least 1200 px tall).
   To use another file or a link, change this line. */
const FOUNDER_PHOTO = '/sharad-chaudhary.jpg';
const FOUNDER_LINKS = [
  ['Instagram', 'https://www.instagram.com/sharad_chaudhary_'],
  ['Facebook', 'https://www.facebook.com/SharadChaudharyOfficial'],
  ['YouTube', 'https://www.youtube.com/channel/UC1wTvXQ-Axeo1jAkk0CG5jg'],
];
function Founder() {
  const root = useRef(null);
  const [missing, setMissing] = useState(false);
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.ph', { clipPath: 'inset(0% 50% 0% 50%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 85%', end: 'top 15%', scrub: 0.4 } });
      gsap.fromTo('.ph img', { scale: 1.3 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 85%', end: 'bottom 70%', scrub: 0.4 } });
      gsap.fromTo('h2', { '--w': 66 }, { '--w': 112, ease: 'none', scrollTrigger: { trigger: 'h2', start: 'top 95%', end: 'top 50%', scrub: 0.4 } });
    }, root);
    return () => ctx.revert();
  }, [missing]);
  const lost = () => { setMissing(true); requestAnimationFrame(() => ScrollTrigger.refresh()); };
  const dev = import.meta.env?.DEV;
  return (
    <section className={`dz-sec dz-black dz-founder ${missing && !dev ? 'nop' : ''}`} id="founder" ref={root}>
      {(!missing || dev) && (
        <div className="ph">
          {missing ? <p>Add the photo here:<br /><b>public/sharad-chaudhary.jpg</b><br />Only you see this note. Visitors do not.</p>
            : <img src={FOUNDER_PHOTO} alt="Sharad Chaudhary" decoding="async" onError={lost} />}
        </div>
      )}
      <div className="tx">
        <h2>Sharad Chaudhary</h2>
        <p className="role">Founder, director and producer</p>
        <p className="lead">Sharad founded Dreamz Production House in Delhi in 2015. It soon became known for promoting young talent in modelling and entertainment.</p>
        <p>Today the same house makes fashion shows, pageants, films and web series, and still casts new faces.</p>
        <ul>{FOUNDER_LINKS.map(([n, h]) => <li key={n}><a href={h} target="_blank" rel="noopener noreferrer">{n}</a></li>)}</ul>
        <a className="dz-btn" href="/about">Read our story</a>
      </div>
    </section>
  );
}

/* ───────────── 3 · divisions: walk down the runway ───────────── */
const GAP = 1400;
function Runway() {
  const [flat] = useState(prefersReducedMotion);
  const root = useRef(null);
  const world = useRef(null);
  const stRef = useRef(null);
  const [act, setAct] = useState(0);
  const n = DIVISIONS.length;
  useLayoutEffect(() => {
    if (flat) return;
    const ctx = gsap.context(() => {
      const looks = gsap.utils.toArray('.dz-look');
      const lamps = gsap.utils.toArray('.dz-lamp');
      const o = { z: 0 };
      const draw = () => {
        world.current.style.transform = `translateZ(${o.z}px)`;
        looks.forEach((l, k) => {
          const z = o.z - k * GAP; /* 0 = standing in front of you */
          const a = z > 60 ? 1 - (z - 60) / 420 : 1 + z / (GAP * 3.4);
          l.style.opacity = gsap.utils.clamp(0, 1, a);
          l.style.visibility = a <= 0 ? 'hidden' : 'visible';
        });
        lamps.forEach((l) => {
          const z = o.z - +l.dataset.z;
          l.style.opacity = z > 500 ? 0 : gsap.utils.clamp(0, 1, 1 + z / (GAP * 4));
        });
      };
      draw();
      const t = gsap.to(o, {
        z: (n - 1) * GAP, ease: 'none', onUpdate: draw,
        scrollTrigger: {
          trigger: root.current, pin: true, start: 'top top', end: () => '+=' + window.innerHeight * 5, scrub: 0.7, invalidateOnRefresh: true,
          snap: { snapTo: 1 / (n - 1), duration: { min: 0.3, max: 0.8 }, ease: 'power2.inOut', delay: 0.06, inertia: false },
          onUpdate: (s) => setAct(Math.round(s.progress * (n - 1))),
        },
      });
      stRef.current = t.scrollTrigger;
    }, root);
    return () => ctx.revert();
  }, [flat, n]);
  const go = (k) => {
    const st = stRef.current;
    if (!st) { setAct(k); return; }
    const y = st.start + (k / (n - 1)) * (st.end - st.start);
    if (window.__lenis) window.__lenis.scrollTo(y, { duration: 1.4 }); else window.scrollTo({ top: y, behavior: 'smooth' });
  };
  return (
    <section className={`dz-run ${flat ? 'flat' : ''}`} id="services" ref={root} aria-label="Divisions">
      <div className="dz-stage" aria-hidden="true">
        {flat ? <img src={DIVISIONS[act].img} alt="" /> : (
          <div className="dz-world" ref={world}>
            {DIVISIONS.map((d, k) => (
              <div className="dz-look" key={d.id} style={{ '--side': k % 2 ? 1 : -1, '--z': `${-k * GAP}px` }}><img src={d.img} alt="" decoding="async" /></div>
            ))}
            {Array.from({ length: n * 4 }, (_, k) => [-1, 1].map((s) => (
              <i className="dz-lamp" key={`${k}${s}`} data-z={k * (GAP / 4) - 200} style={{ '--side': s, '--z': `${-(k * (GAP / 4) - 200)}px` }} />
            )))}
          </div>
        )}
      </div>
      <ol className="dz-list">
        {DIVISIONS.map((d, k) => (
          <li key={d.id} className={k === act ? 'on' : ''}>
            <button className="t" onClick={() => go(k)} aria-expanded={k === act}>{d.title}</button>
            <div className="bd"><div>
              <p>{d.text}</p>
              <p className="tg">{d.tags.join(', ')}</p>
              <a className="dz-btn solid" href={ask(d.title)}>Enquire</a>
            </div></div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ───────────── 4 · shows ───────────── */
function Shows() {
  const [open, setOpen] = useState(0);
  const [bg, setBg] = useState(0);
  const pick = (k) => { setOpen(open === k ? -1 : k); setBg(k); };
  /* opening a season changes the page height, so later scroll triggers must be re-measured */
  const settled = (e) => { if (e.propertyName === 'grid-template-rows') ScrollTrigger.refresh(); };
  return (
    <section className="dz-sec dz-black dz-shows" id="shows">
      <div className="dz-shows__bg" aria-hidden="true"><div>{SEASONS.map((s, k) => <img key={s.no} src={SHOW[s.imgs?.[0] ?? 1]} alt="" className={k === bg ? 'on' : ''} decoding="async" />)}</div></div>
      <Stretch lines={['Bharat', 'Designer Show']} />
      <div className="dz-seas" onTransitionEnd={settled}>
        {SEASONS.map((s, k) => (
          <div className={`dz-sea ${open === k ? 'on' : ''}`} key={s.no}>
            <h3><button onClick={() => pick(k)} aria-expanded={open === k}>
              <span className="c">{s.city}</span>
              <span className="m">Season {s.no}<br />{s.when}</span>
            </button></h3>
            <div className="bd"><div className="in">
              <div className="tx">
                <p>{s.line}</p>
                {s.upcoming && <a className="dz-btn solid" href="/events">Register interest</a>}
              </div>
              {!s.upcoming && <div className="ph">{s.imgs.map((i) => <figure key={i}><img src={thumb(SHOW[i])} alt={`Bharat Designer Show, season ${s.no}`} loading="lazy" decoding="async" /></figure>)}</div>}
            </div></div>
          </div>
        ))}
      </div>
      <div className="dz-other">
        <h3>Also by Dreamz</h3>
        <ul>{OTHER_SHOWS.map(([t, m]) => <li key={t}><span>{t}</span><span>{m}</span></li>)}</ul>
      </div>
    </section>
  );
}

/* ───────────── 5 · casting: slide across the photo to flip through faces ───────────── */
const FACES = [IMG.portraitMono, IMG.portraitBlazer, IMG.runwayWhite, SHOW[5], SHOW[8], SHOW[12]].filter(Boolean);
function Casting() {
  const [i, setI] = useState(0);
  const held = useRef(false);
  const box = useRef(null);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    let seen = false;
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    io.observe(box.current);
    const t = setInterval(() => { if (seen && !held.current) setI((v) => (v + 1) % FACES.length); }, 1400);
    return () => { clearInterval(t); io.disconnect(); };
  }, []);
  const scrub = (e) => {
    held.current = true;
    const r = box.current.getBoundingClientRect();
    setI(gsap.utils.clamp(0, FACES.length - 1, Math.floor(((e.clientX - r.left) / r.width) * FACES.length)));
  };
  return (
    <section className="dz-sec dz-black dz-cast" id="casting">
      <div className="dz-glow" aria-hidden="true"><div>{FACES.map((f, k) => <img key={k} src={thumb(f)} alt="" className={k === i ? 'on' : ''} decoding="async" />)}</div></div>
      <div className="tx">
        <Stretch lines={['Want to', 'model or act?']} />
        <p className="lead">We are always meeting models, actors, kids and pageant contestants. Register once and the casting team considers you for upcoming shows, films and ads.</p>
        <a className="dz-btn solid" href={BRAND.modelRegister} target="_blank" rel="noopener noreferrer">Register now</a>
      </div>
      <div className="dz-faces" ref={box} onPointerMove={scrub} onPointerLeave={() => { held.current = false; }}>
        {FACES.map((f, k) => <img key={k} src={thumb(f)} alt="" className={k === i ? 'on' : ''} decoding="async" />)}
        <div className="tk" aria-hidden="true">{FACES.map((_, k) => <i key={k} className={k === i ? 'on' : ''} />)}</div>
      </div>
    </section>
  );
}

/* ───────────── 6 · process ───────────── */
function Process() {
  const root = useRef(null);
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.dz-step').forEach((s) =>
        gsap.fromTo(s, { '--w': 70, '--l': 0 }, { '--w': 108, '--l': 1, ease: 'none', scrollTrigger: { trigger: s, start: 'top 90%', end: 'top 50%', scrub: 0.4 } }));
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <section className="dz-sec dz-black dz-proc" id="process" ref={root}>
      <div className="hd">
        <h2>How a project runs</h2>
        <p>A pageant, a film or a thirty-second ad all follow the same path. Only the size of the crew changes.</p>
        <img src={thumb(IMG.filmmaker)} alt="Camera crew on a film set" loading="lazy" decoding="async" />
      </div>
      <ol>{PROCESS.map((p, k) => <li className="dz-step" key={p.title}><span>{k + 1}</span><h3>{p.title}</h3><p>{p.text}</p></li>)}</ol>
    </section>
  );
}

/* ───────────── 7 · gallery + lightbox that opens out of the photo you tapped ───────────── */
const FR = [1, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 18, 2].map((n) => SHOW[n]).filter(Boolean);
const TALL = [1, 0, 0, 1, 0, 1, 0, 0];
function Frames() {
  const [open, setOpen] = useState(-1);
  const from = useRef(null);
  const lb = useRef(null);
  const grid = useRef(null);
  /* photos open like shutters, alternately from the top and the bottom */
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray('button', grid.current).forEach((b, k) =>
        gsap.fromTo(b, { clipPath: k % 2 ? 'inset(0% 0% 100% 0%)' : 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, delay: (k % 4) * 0.07, ease: 'power4.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: b, start: 'top 92%', once: true } }));
    }, grid);
    return () => ctx.revert();
  }, []);
  const isOpen = open >= 0;
  const n = FR.length;
  useLayoutEffect(() => {
    if (!isOpen) return;
    window.__lenis?.stop?.();
    const src = from.current;
    lb.current.querySelector('.x').focus({ preventScroll: true });
    let tw;
    if (src && !prefersReducedMotion()) {
      const r = src.getBoundingClientRect();
      tw = gsap.fromTo(lb.current,
        { clipPath: `inset(${Math.max(0, r.top)}px ${Math.max(0, window.innerWidth - r.right)}px ${Math.max(0, window.innerHeight - r.bottom)}px ${Math.max(0, r.left)}px)` },
        { clipPath: 'inset(0px 0px 0px 0px)', duration: 0.7, ease: 'power4.inOut' });
    }
    const key = (e) => {
      if (e.key === 'Escape') setOpen(-1);
      if (e.key === 'ArrowRight') setOpen((v) => (v + 1) % n);
      if (e.key === 'ArrowLeft') setOpen((v) => (v - 1 + n) % n);
      if (e.key === 'Tab') {
        const b = [...lb.current.querySelectorAll('button')];
        const at = b.indexOf(document.activeElement);
        e.preventDefault();
        b[(at + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus();
      }
    };
    window.addEventListener('keydown', key);
    return () => { tw?.kill(); window.removeEventListener('keydown', key); window.__lenis?.start?.(); src?.focus({ preventScroll: true }); };
  }, [isOpen, n]);
  return (
    <section className="dz-sec dz-black dz-frames" id="frames">
      <Stretch lines={['From the', 'front row']} />
      <div className="dz-grid" ref={grid}>
        {FR.map((f, k) => (
          <button className={TALL[k % TALL.length] ? 'tall' : ''} key={k} onClick={(e) => { from.current = e.currentTarget; setOpen(k); }} aria-label={`Open photo ${k + 1} of ${n}`}>
            <img src={thumb(f)} alt="" loading="lazy" decoding="async" />
          </button>
        ))}
      </div>
      {isOpen && (
        <div className="dz-lb" ref={lb} role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={() => setOpen(-1)}>
          <img src={FR[open]} alt={`Photo ${open + 1} of ${n}`} onClick={(e) => e.stopPropagation()} />
          <div className="ct" onClick={(e) => e.stopPropagation()}>
            <span>{pad(open + 1)} / {pad(n)}</span>
            <button onClick={() => setOpen((open - 1 + n) % n)}>Previous</button>
            <button onClick={() => setOpen((open + 1) % n)}>Next</button>
            <button className="x" onClick={() => setOpen(-1)}>Close</button>
          </div>
        </div>
      )}
    </section>
  );
}

/* ───────────── 8 · ending: the form is on the Contact page ───────────── */
function Ending() {
  return (
    <section className="dz-sec dz-black dz-last" id="contact">
      <Stretch lines={['Have an idea?', 'Let’s make it.']} />
      <div className="dz-row">
        <a className="dz-btn solid" href="/contact">Start a project</a>
        <a className="dz-btn" href={waLink('Hi Dreamz, I would like to know more.')} target="_blank" rel="noopener noreferrer">WhatsApp us</a>
      </div>
    </section>
  );
}

/* ───────────── page ───────────── */
export default function Home() {
  useEffect(() => {
    const re = () => ScrollTrigger.refresh();
    window.addEventListener('load', re);
    return () => window.removeEventListener('load', re);
  }, []);
  return (
    <main className="dz">
      <style>{CSS}</style>
      <Intro />
      <Hero />
      <About />
      <Founder />
      <Runway />
      <Shows />
      <Casting />
      <Process />
      <Frames />
      <Ending />
    </main>
  );
}

/* ───────────── styles ───────────── */
const CSS = `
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
.dz .dz-btn{display:inline-block;--fg:#fff;--bg:#000;position:relative;isolation:isolate;overflow:hidden;padding:14px 24px;border:1px solid var(--fg);color:var(--fg);font-weight:600;font-size:15px;line-height:1.3;transition:color .4s var(--ease)}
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
.dz .dz-now .nm{display:none}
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

/* founder */
.dz-founder{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:clamp(32px,7vw,120px);align-items:center}
.dz-founder .ph{position:relative;aspect-ratio:4/5;max-height:76vh;width:100%;overflow:hidden;background:#161616}
.dz-founder .ph img{position:absolute;inset:0}
.dz-founder .ph p{position:absolute;inset:0;display:grid;place-content:center;text-align:center;border:2px dashed #fff;padding:20px}
.dz-founder .tx{display:grid;gap:16px;justify-items:start}
.dz-founder h2{--w:112;font-weight:750;font-size:clamp(32px,4.4vw,64px);line-height:1.02;letter-spacing:-.03em;font-stretch:calc(var(--w)*1%)}
.dz-founder .role{font-size:18px;font-weight:600}
.dz-founder .tx p{max-width:34em}
.dz-founder .lead{margin-top:8px}
.dz-founder ul{display:flex;flex-wrap:wrap;gap:4px 26px;margin:6px 0 10px}
.dz-founder li a{display:block;padding:8px 0;text-decoration:underline;text-underline-offset:5px}
.dz-founder.nop{grid-template-columns:minmax(0,1fr)}

/* 8 ending */
.dz-last{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:end;gap:28px}

@media (max-width:899px){
  .dz-hero::after{background:linear-gradient(rgba(0,0,0,.45),transparent 16%),linear-gradient(to top,rgba(0,0,0,.92),rgba(0,0,0,.66) 42%,transparent 66%)}
  .dz-now{position:static;justify-content:space-between;align-items:center;margin-top:26px}
  .dz .dz-now .nm{display:block;min-height:44px;line-height:44px;font-size:18px;font-weight:700;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:6px;animation:dz-wide .9s .5s var(--ease) both}
  @keyframes dz-wide{from{font-stretch:62%;opacity:0}to{font-stretch:108%;opacity:1}}
  .dz-tabs{margin-top:0;gap:6px;padding-bottom:10px}
  .dz-tabs button{height:44px;padding:0}
  .dz-tabs button::before,.dz-tabs i{top:20px}
  .dz-tabs span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  .dz-about .wide{height:110vw;max-height:74vh}
  .dz-about__grid,.dz-proc,.dz-cast,.dz-founder{grid-template-columns:minmax(0,1fr)}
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
@media (max-width:560px){.dz-other li{flex-direction:column;gap:2px}.dz-other li span+span{text-align:left}}
@media (prefers-reduced-motion:reduce){.dz *,.dz *::before,.dz *::after{transition-duration:.01s!important;transition-delay:0s!important;animation:none!important}}
`;