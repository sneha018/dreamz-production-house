import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, prefersReducedMotion, isTouch, scrollToId } from '../lib/gsap.js';
import { IMG, SHOW, BRAND, waLink } from '../data/content.js';

const thumb = (u) => u.replace('w=1600', 'w=900');

/* ───────────── content ───────────── */
const LINE = [IMG.portraitMono, SHOW[5], IMG.portraitBlazer, SHOW[8], IMG.runwayWhite].filter(Boolean);
const ROLES = [
  { id: 'Model', title: 'Models', text: 'For runway shows, shoots and brand campaigns.', img: SHOW[4] || IMG.runwayWhite },
  { id: 'Actor', title: 'Actors', text: 'For films, web series and ads.', img: IMG.portraitBlazer },
  { id: 'Kids', title: 'Kids', text: 'For ads, films and shows. A parent or guardian applies.', img: SHOW[12] || SHOW[6] },
  { id: 'Pageant contestant', title: 'Pageant contestants', text: 'For our upcoming beauty pageants.', img: SHOW[9] || IMG.portraitMono },
];
const LEVELS = ['I am new', 'I have done some work', 'I work professionally'];
const TIPS = ['Stand in daylight, facing the camera.', 'Show your face clearly, with no filters.', 'Wear simple, well-fitted clothes.', 'Keep the background plain.'];

/* ───────────── 1 · line-up: the focus frame moves to the face you point at ───────────── */
function LineUp() {
  const row = useRef(null);
  const frame = useRef(null);
  const [on, setOn] = useState(Math.min(2, LINE.length - 1));
  const held = useRef(false);

  useLayoutEffect(() => {
    const place = () => {
      const p = row.current.children[on];
      const m = window.innerWidth < 900 ? 10 : 18;
      const t = p.offsetTop < 40 ? 84 : p.offsetTop + m; /* keep clear of the header */
      Object.assign(frame.current.style, { left: `${p.offsetLeft + m}px`, top: `${t}px`, width: `${p.offsetWidth - m * 2}px`, height: `${p.offsetTop + p.offsetHeight - m - t}px` });
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [on]);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const t = setInterval(() => {
      if (held.current || document.hidden || window.scrollY > window.innerHeight * 0.7) return;
      const seen = [...row.current.children].filter((c) => c.offsetWidth).length;
      setOn((v) => (v + 1) % seen);
    }, 2600);
    return () => clearInterval(t);
  }, []);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.p img', { yPercent: 100 }, { yPercent: 0, duration: 1.2, stagger: 0.09, ease: 'power4.out' });
      gsap.fromTo('.tx > *', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9, delay: 0.9, stagger: 0.12, ease: 'power3.out' });
      gsap.fromTo('.focus', { opacity: 0 }, { opacity: 1, duration: 0.5, delay: 1.1 });
    }, row.current.parentElement);
    return () => ctx.revert();
  }, []);

  return (
    <section className="cs-top" id="top" onPointerLeave={() => { held.current = false; }}>
      <div className="row" ref={row}>
        {LINE.map((s, k) => (
          <div key={k} className={`p ${k === on ? 'on' : ''}`} onPointerEnter={(e) => { if (e.pointerType === 'mouse') held.current = true; setOn(k); }}>
            <img src={s} alt="" decoding="async" />
          </div>
        ))}
      </div>
      <div className="focus" ref={frame} aria-hidden="true"><i /><i /><i /><i /></div>
      <div className="tx">
        <h1>We are looking for new faces</h1>
        <p>Models, actors, kids and pageant contestants. Experience is not needed to apply.</p>
        <button type="button" className="btn solid" onClick={() => scrollToId('apply')}>Apply now</button>
      </div>
    </section>
  );
}

/* ───────────── 2 · roles: pick one and it is filled in for you ───────────── */
function Roles({ pick }) {
  const root = useRef(null);
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.role').forEach((t, k) =>
        gsap.fromTo(t, { clipPath: k % 2 ? 'inset(0% 0% 100% 0%)' : 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, delay: (k % 4) * 0.08, ease: 'power4.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: t, start: 'top 88%', once: true } }));
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <section className="cs-sec" ref={root}>
      <h2>Who we cast</h2>
      <div className="cs-roles">
        {ROLES.map((r) => (
          <button type="button" className="role" key={r.id} onClick={() => pick(r.id)}>
            <img src={thumb(r.img)} alt="" loading="lazy" decoding="async" />
            <span className="cp"><strong>{r.title}</strong><span>{r.text}</span><u>Apply</u></span>
          </button>
        ))}
      </div>
    </section>
  );
}

/* ───────────── save the card as a picture ───────────── */
async function savePicture(f, photo) {
  await document.fonts?.ready;
  const W = 1080; const H = 1440; const P = 1040;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
  const im = new Image();
  im.src = photo;
  await im.decode();
  const k = Math.max(W / im.naturalWidth, P / im.naturalHeight);
  const w = im.naturalWidth * k; const h = im.naturalHeight * k;
  x.save(); x.beginPath(); x.rect(0, 0, W, P); x.clip();
  x.drawImage(im, (W - w) / 2, (P - h) * 0.22, w, h);
  x.restore();
  x.fillStyle = '#000'; x.textBaseline = 'alphabetic';
  let size = 88;
  const font = (wt, px) => `${wt} ${px}px Archivo, system-ui, sans-serif`;
  do { x.font = font(800, size); size -= 4; } while (x.measureText(f.name).width > W - 112 && size > 36);
  x.fillText(f.name, 56, 1150);
  x.font = font(500, 36);
  [[f.role, f.city].filter(Boolean).join(', '), [f.age && `Age ${f.age}`, f.height && `${f.height} cm`].filter(Boolean).join(', '), f.level].filter(Boolean).forEach((t, i) => x.fillText(t, 56, 1222 + i * 52));
  x.font = font(700, 28);
  x.textAlign = 'right';
  x.fillText('Dreamz Production House', W - 56, H - 52);
  const blob = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.92));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${f.name.trim().replace(/[^\p{L}\p{N}]+/gu, '-') || 'casting'}-card.jpg`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/* ───────────── 3 · apply: the card fills in while you type ───────────── */
function Field({ id, label, err, hint, ...p }) {
  const note = err || hint;
  return (
    <div className={`fld ${err ? 'bad' : ''}`}>
      <label htmlFor={`cs-${id}`}>{label}</label>
      <input id={`cs-${id}`} aria-invalid={!!err} aria-describedby={note ? `cs-${id}-n` : undefined} {...p} />
      {note && <small id={`cs-${id}-n`}>{note}</small>}
    </div>
  );
}

function Apply({ role, setRole }) {
  const [f, setF] = useState({ name: '', age: '', city: '', height: '', phone: '', link: '', level: LEVELS[0], guardian: '', ok: false });
  const [photo, setPhoto] = useState('');
  const [err, setErr] = useState({});
  const [note, setNote] = useState('');
  const card = useRef(null);
  const minor = role === 'Kids' || (f.age !== '' && +f.age < 18);
  const set = (k) => (e) => { const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value; setNote(''); setErr((o) => (o[k] ? { ...o, [k]: undefined } : o)); setF((o) => ({ ...o, [k]: v })); };

  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo); }, [photo]);

  /* the card tilts towards the pointer */
  useEffect(() => {
    if (isTouch() || prefersReducedMotion()) return;
    const el = card.current;
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.7, ease: 'power3' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.7, ease: 'power3' });
    gsap.set(el, { transformPerspective: 1000 });
    const zone = el.closest('section');
    const mv = (e) => {
      const r = el.getBoundingClientRect();
      ry(gsap.utils.clamp(-9, 9, ((e.clientX - r.left - r.width / 2) / window.innerWidth) * 22));
      rx(gsap.utils.clamp(-7, 7, ((e.clientY - r.top - r.height / 2) / window.innerHeight) * -14));
    };
    const lv = () => { rx(0); ry(0); };
    zone.addEventListener('pointermove', mv);
    zone.addEventListener('pointerleave', lv);
    return () => { zone.removeEventListener('pointermove', mv); zone.removeEventListener('pointerleave', lv); };
  }, []);

  const addPhoto = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) { setErr((v) => ({ ...v, photo: 'Choose a JPG or PNG photo' })); return; }
    setErr((v) => ({ ...v, photo: undefined }));
    setPhoto(URL.createObjectURL(file));
  };

  const save = async () => {
    if (f.name.trim().length < 2) { setErr((v) => ({ ...v, name: 'Enter a name first' })); document.getElementById('cs-name')?.focus(); return; }
    try { await savePicture({ ...f, role }, photo); setNote('Card saved. Attach it in WhatsApp after you send your details.'); }
    catch { setErr((v) => ({ ...v, photo: 'This photo could not be read. Try a JPG or PNG.' })); }
  };

  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (f.name.trim().length < 2) er.name = 'Enter the full name';
    if (!(+f.age >= 1 && +f.age <= 90)) er.age = 'Enter the age in years';
    if (minor && f.guardian.trim().length < 2) er.guardian = 'Enter the parent or guardian’s name';
    if (f.city.trim().length < 2) er.city = 'Enter the city';
    if (f.height && !(+f.height >= 40 && +f.height <= 230)) er.height = 'Enter the height in cm, for example 170';
    if (f.phone.replace(/\D/g, '').length < 8) er.phone = 'Enter a phone number with at least 8 digits';
    if (!f.ok) er.ok = 'Tick the box so we can contact you';
    setErr(er);
    const first = Object.keys(er)[0];
    if (first) { document.getElementById(`cs-${first}`)?.focus(); return; }
    const text = [
      'Hi Dreamz, I would like to apply for casting.',
      `Applying as: ${role}`,
      `Name: ${f.name.trim()}`,
      `Age: ${f.age}`,
      minor && `Parent or guardian: ${f.guardian.trim()}`,
      `City: ${f.city.trim()}`,
      f.height && `Height: ${f.height} cm`,
      `Experience: ${f.level}`,
      `Phone: ${f.phone.trim()}`,
      f.link.trim() && `Instagram or portfolio: ${f.link.trim()}`,
      'I will send my photos in this chat.',
    ].filter(Boolean).join('\n');
    window.open(waLink(text), '_blank', 'noopener');
    setNote('WhatsApp is opening. Tap send there, then attach your card or photos.');
  };

  const facts = [f.age && `Age ${f.age}`, f.height && `${f.height} cm`].filter(Boolean).join(', ');
  return (
    <section className="cs-sec cs-apply" id="apply">
      <div className="side">
        <div className="card" ref={card}>
          <label className={`ph ${photo ? 'has' : ''}`}>
            {photo && <img src={photo} alt="Your photo" />}
            <span>{photo ? 'Change photo' : 'Add your photo'}</span>
            <input type="file" accept="image/*" onChange={addPhoto} aria-describedby="cs-photo-n" />
          </label>
          <div className="nf">
            <strong className={f.name ? '' : 'mt'}>{f.name || 'Your name'}</strong>
            <span>{[role, f.city].filter(Boolean).join(', ')}</span>
            <span>{facts || 'Age, height'}</span>
            <b>Dreamz Production House</b>
          </div>
        </div>
        <div className="under">
          <p id="cs-photo-n" role={err.photo ? 'alert' : undefined}>{err.photo || 'The photo stays on your device until you send it yourself.'}</p>
          {photo && <button type="button" className="btn" onClick={save}>Save card as a picture</button>}
        </div>
      </div>

      <form onSubmit={submit} noValidate>
        <h2>Make your card</h2>
        <fieldset>
          <legend>Applying as</legend>
          <div className="chips">
            {ROLES.map((r) => <label key={r.id}><input type="radio" name="role" checked={role === r.id} onChange={() => { setRole(r.id); setNote(''); }} /><span>{r.id}</span></label>)}
          </div>
        </fieldset>
        <Field id="name" label={minor ? 'Child’s full name' : 'Full name'} err={err.name} value={f.name} onChange={set('name')} autoComplete={minor ? 'off' : 'name'} maxLength={40} />
        <div className="two">
          <Field id="age" label="Age" err={err.age} value={f.age} onChange={set('age')} type="number" inputMode="numeric" min="1" max="90" />
          <Field id="height" label="Height in cm (optional)" err={err.height} value={f.height} onChange={set('height')} type="number" inputMode="numeric" min="40" max="230" />
        </div>
        {minor && <Field id="guardian" label="Parent or guardian’s name" err={err.guardian} hint="Under 18, a parent or guardian must apply." value={f.guardian} onChange={set('guardian')} autoComplete="name" />}
        <div className="two">
          <Field id="city" label="City" err={err.city} value={f.city} onChange={set('city')} autoComplete="address-level2" maxLength={40} />
          <Field id="phone" label={minor ? 'Parent’s phone' : 'Phone'} err={err.phone} value={f.phone} onChange={set('phone')} type="tel" autoComplete="tel" />
        </div>
        <Field id="link" label="Instagram or portfolio link (optional)" value={f.link} onChange={set('link')} autoComplete="off" />
        <div className="fld">
          <label htmlFor="cs-level">Experience</label>
          <select id="cs-level" value={f.level} onChange={set('level')}>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select>
        </div>
        <div className={`fld ok ${err.ok ? 'bad' : ''}`}>
          <label><input id="cs-ok" type="checkbox" checked={f.ok} onChange={set('ok')} aria-invalid={!!err.ok} /><span>{minor ? 'I am the parent or guardian, and Dreamz may contact me about casting.' : 'Dreamz may contact me about casting.'}</span></label>
          {err.ok && <small>{err.ok}</small>}
        </div>
        <div className="ft">
          <button type="submit" className="btn solid">Send on WhatsApp</button>
          {BRAND.modelRegister && <a className="ln" href={BRAND.modelRegister} target="_blank" rel="noopener noreferrer">Use the online registration form</a>}
        </div>
        <p className="note" role="status">{note}</p>
      </form>
    </section>
  );
}

/* ───────────── 4 · what happens next + photo tips ───────────── */
function Next() {
  return (
    <section className="cs-sec cs-next">
      <div>
        <h2>What happens next</h2>
        <ol>
          <li><h3>Send your details</h3><p>Fill in the form and tap send in WhatsApp.</p></li>
          <li><h3>Add your photos</h3><p>Attach your card, plus one close-up and one full-length photo.</p></li>
          <li><h3>We look at your profile</h3><p>The casting team considers you for upcoming shows, films and ads, and calls you when a role fits.</p></li>
        </ol>
      </div>
      <div className="tips">
        <img src={thumb(SHOW[3] || IMG.runwayWhite)} alt="" loading="lazy" decoding="async" />
        <div><h3>For a good photo</h3><ul>{TIPS.map((t) => <li key={t}>{t}</li>)}</ul></div>
      </div>
    </section>
  );
}

/* ───────────── page (the header comes from Navbar.jsx) ───────────── */
export default function Casting() {
  const [role, setRole] = useState(ROLES[0].id);
  useEffect(() => {
    const before = document.title;
    document.title = 'Casting | Dreamz Production House';
    if (!window.location.hash) window.scrollTo(0, 0);
    let alive = true;
    const re = () => alive && ScrollTrigger.refresh();
    window.addEventListener('load', re);
    const t = setTimeout(re, 200);
    return () => { alive = false; document.title = before; window.removeEventListener('load', re); clearTimeout(t); };
  }, []);
  return (
    <main className="cs">
      <style>{CSS}</style>
      <LineUp />
      <Roles pick={(id) => { setRole(id); scrollToId('apply'); }} />
      <Apply role={role} setRole={setRole} />
      <Next />
      <footer className="cs-foot">
        <span>© {BRAND.since}–{new Date().getFullYear()} {BRAND.name}</span>
        <span className="so">{BRAND.socials.map((s) => <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer">{s.name}</a>)}</span>
      </footer>
    </main>
  );
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,300..900&display=swap');
.cs{--pad:clamp(18px,3.4vw,56px);--ease:cubic-bezier(.7,0,.15,1);background:#000;color:#fff;font-family:'Archivo',system-ui,sans-serif;font-size:16px;line-height:1.6;overflow-x:clip;-webkit-font-smoothing:antialiased}
.cs,.cs *{box-sizing:border-box}
.cs :where(h1,h2,h3,p,ul,ol,fieldset,legend){margin:0;padding:0;border:0}
.cs :where(ul,ol){list-style:none}
.cs :where(img){display:block;width:100%;height:100%;object-fit:cover;object-position:50% 22%}
.cs :where(a){color:inherit;text-decoration:none}
.cs :where(button,input,select){font:inherit;color:inherit}
.cs :where(button){background:none;border:0;padding:0;cursor:pointer;text-align:left}
.cs :focus-visible{outline:2px solid #fff;outline-offset:4px}
.cs h1,.cs h2{font-weight:700;line-height:1.08;letter-spacing:-.025em;text-wrap:balance}
.cs h1{font-size:clamp(34px,4.4vw,64px);max-width:10em}
.cs h2{font-size:clamp(28px,3.3vw,48px)}
.cs h3{font-size:clamp(19px,1.6vw,23px);font-weight:700;line-height:1.3;letter-spacing:-.01em}
.cs-sec{padding:clamp(72px,8vw,124px) var(--pad)}
.cs .btn{display:inline-block;padding:14px 24px;border:1px solid #fff;font-weight:600;font-size:15px;line-height:1.3;transition:background-color .3s,color .3s}
.cs .btn.solid{background:#fff;color:#000}
@media (hover:hover){.cs .btn:hover{background:#fff;color:#000}.cs .btn.solid:hover{background:#000;color:#fff}}

/* 1 line-up */
.cs-top{position:relative;height:100svh;min-height:540px;overflow:hidden}
.cs-top .row{height:100%;display:grid;grid-template-columns:repeat(5,1fr);gap:4px}
.cs-top .p{overflow:hidden;min-height:0}
.cs-top .p img{filter:brightness(.42);transition:filter .5s}
.cs-top .p.on img{filter:none}
.cs-top::after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(to top,rgba(0,0,0,.92),rgba(0,0,0,.45) 36%,transparent 62%)}
.cs-top .focus{position:absolute;z-index:1;pointer-events:none;transition:left .6s var(--ease),top .6s var(--ease),width .6s var(--ease),height .6s var(--ease)}
.cs-top .focus i{position:absolute;width:30px;height:30px;border:solid #fff;border-width:3px 0 0 3px;left:0;top:0}
.cs-top .focus i:nth-child(2){left:auto;right:0;rotate:90deg}
.cs-top .focus i:nth-child(3){left:auto;top:auto;right:0;bottom:0;rotate:180deg}
.cs-top .focus i:nth-child(4){top:auto;bottom:0;rotate:270deg}
.cs-top .tx{position:absolute;z-index:2;left:var(--pad);right:var(--pad);bottom:clamp(40px,7vh,72px);display:grid;gap:14px;justify-items:start;pointer-events:none}
.cs-top .tx p{font-size:clamp(16px,1.3vw,19px);max-width:36em}
.cs-top .btn{pointer-events:auto;margin-top:8px}

/* 2 roles */
.cs-roles{margin-top:clamp(28px,3.4vw,52px);display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.cs-roles .role{position:relative;overflow:hidden;aspect-ratio:3/4.4}
.cs-roles .role:focus-visible{outline-offset:-6px}
.cs-roles img{position:absolute;inset:0;transition:transform 1.1s var(--ease)}
.cs-roles .role::after{content:'';position:absolute;inset:0;background:linear-gradient(to top,rgba(0,0,0,.92),rgba(0,0,0,.45) 36%,transparent 62%)}
.cs-roles .cp{position:absolute;z-index:1;left:clamp(14px,1.6vw,26px);right:clamp(14px,1.6vw,26px);bottom:clamp(14px,1.6vw,24px);display:grid;gap:6px;line-height:1.45}
.cs-roles strong{font-size:clamp(19px,1.7vw,25px);line-height:1.2;letter-spacing:-.015em;font-stretch:88%;transition:font-stretch .6s var(--ease)}
.cs-roles u{font-weight:700;text-underline-offset:6px;margin-top:4px}
@media (hover:hover){.cs-roles .role:hover img{transform:scale(1.06)}.cs-roles .role:hover strong{font-stretch:106%}}

/* 3 apply */
.cs-apply{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:clamp(36px,7vw,120px);align-items:start}
.cs-apply .side{position:sticky;top:96px;display:grid;gap:18px}
.cs-apply .card{background:#fff;color:#000;width:100%;max-width:min(430px,calc((100svh - 230px)*.75));min-width:260px;aspect-ratio:3/4;display:flex;flex-direction:column}
.cs-apply .ph{position:relative;flex:1;min-height:0;display:grid;place-items:center;background:#e4e4e4;cursor:pointer;overflow:hidden}
.cs-apply .ph img{position:absolute;inset:0}
.cs-apply .ph input{position:absolute;inset:0;opacity:0;cursor:pointer;font-size:0}
.cs-apply .ph span{position:relative;font-weight:700;padding:12px 18px;background:#000;color:#fff}
.cs-apply .ph.has span{position:absolute;right:12px;bottom:12px;padding:8px 13px;font-size:14px}
.cs-apply .ph:focus-within{outline:3px solid #fff;outline-offset:3px}
.cs-apply .nf{position:relative;display:grid;padding:16px 18px 16px;line-height:1.45;font-size:15px}
.cs-apply .nf strong{font-size:clamp(22px,2.1vw,30px);font-weight:800;line-height:1.15;letter-spacing:-.025em;overflow-wrap:anywhere;margin-bottom:4px}
.cs-apply .nf strong.mt{color:#767676}
.cs-apply .nf b{margin-top:12px;font-size:13px}
.cs-apply .under{display:grid;gap:14px;justify-items:start;font-size:15px;max-width:430px}
.cs form{display:grid;gap:26px}
.cs form .two{display:grid;grid-template-columns:1fr 1fr;gap:26px 28px}
.cs legend,.cs .fld>label{font-weight:600}
.cs .chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.cs .chips label{position:relative;cursor:pointer}
.cs .chips input{position:absolute;inset:0;opacity:0;cursor:pointer}
.cs .chips span{display:block;padding:11px 18px;border:1px solid rgba(255,255,255,.6);transition:background-color .25s,color .25s}
.cs .chips input:checked+span{background:#fff;color:#000;border-color:#fff;font-weight:600}
.cs .chips input:focus-visible+span{outline:2px solid #fff;outline-offset:3px}
.cs .fld>label{display:block}
.cs .fld>:is(input,select){width:100%;background:#000;border:0;border-bottom:1px solid rgba(255,255,255,.6);border-radius:0;padding:9px 0;font-size:18px;line-height:1.4;outline:0;appearance:none;-moz-appearance:textfield;transition:border-color .2s,box-shadow .2s}
.cs .fld>select{background:linear-gradient(45deg,transparent 50%,#fff 50%) calc(100% - 9px) 55%/7px 7px no-repeat,linear-gradient(-45deg,transparent 50%,#fff 50%) calc(100% - 2px) 55%/7px 7px no-repeat,#000;cursor:pointer}
.cs .fld>input::-webkit-inner-spin-button{appearance:none;margin:0}
.cs .fld>:is(input,select):focus{border-color:#fff;box-shadow:0 1px 0 #fff}
.cs .fld.bad>input{border-bottom-width:3px;border-color:#fff}
.cs .fld small{display:block;margin-top:8px;font-size:15px;opacity:.85}
.cs .fld.bad small{font-weight:700;opacity:1}
.cs .ok label{display:flex;gap:14px;align-items:flex-start;font-weight:500;cursor:pointer}
.cs .ok input{flex:none;width:22px;height:22px;margin:2px 0 0;accent-color:#fff}
.cs form .ft{display:flex;flex-wrap:wrap;gap:14px 26px;align-items:center}
.cs .ln{text-decoration:underline;text-underline-offset:5px;padding:10px 0}
.cs .note{font-weight:600}
.cs .note:empty{display:none}

/* 4 next */
.cs-next{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:clamp(40px,7vw,120px);align-items:start}
.cs-next ol{counter-reset:s;margin-top:clamp(24px,3vw,44px)}
.cs-next ol li{counter-increment:s;position:relative;border-top:1px solid rgba(255,255,255,.4);padding:clamp(18px,1.9vw,28px) 0 clamp(18px,1.9vw,28px) clamp(44px,5vw,80px)}
.cs-next ol li::before{content:counter(s);position:absolute;left:0;font-size:clamp(19px,1.6vw,23px);font-weight:700;line-height:1.3}
.cs-next ol p{max-width:40em;margin-top:4px}
.cs-next .tips{display:grid;gap:22px}
.cs-next .tips img{aspect-ratio:4/5;height:auto;max-height:70svh}
.cs-next .tips ul{margin-top:8px}

.cs-foot{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px 28px;padding:26px var(--pad);border-top:1px solid rgba(255,255,255,.35);font-size:15px}
.cs-foot .so{display:flex;flex-wrap:wrap;gap:22px}
.cs-foot a:hover{text-decoration:underline;text-underline-offset:5px}

@media (max-width:899px){
  .cs-top .row{grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr}
  .cs-top .p:nth-child(n+5){display:none}
  .cs-roles{grid-template-columns:1fr 1fr}
  .cs-roles .cp{font-size:14px}
  .cs-apply,.cs-next{grid-template-columns:minmax(0,1fr)}
  .cs-apply .side{position:static;order:2}
  .cs-apply form{order:1}
  .cs-apply .card{max-width:430px}
}
@media (max-width:480px){.cs form .two{grid-template-columns:minmax(0,1fr)}}
@media (prefers-reduced-motion:reduce){.cs *{transition-duration:.01s!important}}
`;