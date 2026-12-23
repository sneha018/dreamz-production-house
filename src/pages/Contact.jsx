import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../lib/gsap.js';
import { BRAND, DIVISIONS, IMG, waLink } from '../data/content.js';

const EMAIL = BRAND.email || 'dreamzproductionhouse@gmail.com';
const MAP = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(BRAND.address)}`;
const OTHER = 'Something else';
const MAX = 600;
const out = { target: '_blank', rel: 'noopener noreferrer' };
const thumb = (u) => u.replace('w=1600', 'w=900');

/* country codes: [code, name, check, message] */
const CODES = [
  ['+91', 'India +91', (d) => /^0?[1-9]\d{9}$/.test(d), 'Enter a 10-digit phone number'],
  ['+971', 'UAE +971', (d) => /^0?\d{8,9}$/.test(d), 'Enter a UAE number, for example 50 123 4567'],
  ['+', 'Other', (d) => d.length >= 8 && d.length <= 15, 'Enter the number with its country code'],
];

const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const nice = (d) => new Date(`${d}T00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
const fromLink = () => {
  const s = new URLSearchParams(window.location.search).get('service') || '';
  return DIVISIONS.some((d) => d.title === s) ? s : '';
};

/* one rule per field; an empty string means the field is fine */
const RULES = {
  service: (f) => (f.service ? '' : 'Choose what you need'),
  name: (f) => (f.name.trim().length >= 2 ? '' : 'Enter your name'),
  phone: (f) => { const c = CODES.find(([k]) => k === f.code); return c[2](f.phone.replace(/\D/g, '')) ? '' : c[3]; },
  email: (f) => (!f.email.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim()) ? '' : 'Enter an email like name@example.com'),
  date: (f) => (!f.date || f.date >= today() ? '' : 'Choose today or a later date'),
};
const NEED = [['service', 'service'], ['name', 'name'], ['phone', 'phone']];

/* label on top, hint or error underneath, a tick when it is right */
function Field({ id, label, need, err, ok, hint, children }) {
  return (
    <div className={`fld ${err ? 'bad' : ''} ${ok ? 'ok' : ''}`}>
      <label htmlFor={`ct-${id}`}>{label}{!need && <span> (optional)</span>}</label>
      <div className="box">{children}</div>
      <small id={`ct-${id}-n`} role={err ? 'alert' : undefined}>{err || hint || ''}</small>
    </div>
  );
}

function Form() {
  const root = useRef(null);
  const [f, setF] = useState(() => ({ service: fromLink(), city: '', date: '', msg: '', name: '', code: '+91', phone: '', email: '' }));
  const [seen, setSeen] = useState({}); /* fields the person has finished with */
  const [sent, setSent] = useState('');
  const [copied, setCopied] = useState(false);

  const err = (k) => (seen[k] && RULES[k] ? RULES[k](f) : '');
  const ok = (k) => String(f[k]).trim() !== '' && (!RULES[k] || !RULES[k](f));
  const put = (k, v) => { setSent(''); setF((o) => ({ ...o, [k]: v })); };
  const blur = (k) => () => { if (String(f[k]).trim() !== '') setSeen((o) => ({ ...o, [k]: true })); };
  const bind = (k) => ({
    id: `ct-${k}`, name: k, value: f[k], onChange: (e) => put(k, e.target.value), onBlur: blur(k),
    'aria-invalid': !!err(k), 'aria-describedby': `ct-${k}-n`,
  });
  const missing = NEED.filter(([k]) => RULES[k](f)).map(([, n]) => n);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.tile').forEach((t, k) => gsap.fromTo(t, { clipPath: k % 2 ? 'inset(0% 0% 100% 0%)' : 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, delay: (k % 4) * 0.06, ease: 'power4.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: t, start: 'top 96%', once: true } }));
    }, root);
    return () => ctx.revert();
  }, []);

  const phone = () => { const d = f.phone.replace(/\D/g, ''); return f.code === '+' ? `+${d}` : `${f.code} ${d.replace(/^0/, '')}`; };
  const message = () => {
    const project = [`Service: ${f.service}`, f.city.trim() && `City: ${f.city.trim()}`, f.date && `Date needed: ${nice(f.date)}`, f.msg.trim() && `Details: ${f.msg.trim()}`];
    const person = [`Name: ${f.name.trim()}`, `Phone: ${phone()}`, f.email.trim() && `Email: ${f.email.trim()}`];
    return ['Hi Dreamz, I have an enquiry.', project, person].map((x) => [x].flat().filter(Boolean).join('\n')).join('\n\n');
  };

  const send = (how) => {
    setSeen({ service: true, name: true, phone: true, email: true, date: true });
    const first = ['service', 'date', 'name', 'phone', 'email'].find((k) => RULES[k](f));
    if (first) {
      const el = document.getElementById(`ct-${first}`);
      el?.focus({ preventScroll: true });
      (first === 'service' ? el?.closest('fieldset') : el?.closest('.fld'))?.scrollIntoView({ block: 'center', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      return;
    }
    setCopied(false);
    if (how === 'email') window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Enquiry: ${f.service}`)}&body=${encodeURIComponent(message())}`;
    else window.open(waLink(message()), '_blank', 'noopener');
    setSent(how);
  };
  const copy = async () => { try { await navigator.clipboard.writeText(message()); setCopied(true); } catch { setCopied(false); } };

  const services = [...DIVISIONS.map((d) => ({ t: d.title, img: d.img })), { t: OTHER }];
  return (
    <form className="ct-form" ref={root} noValidate onSubmit={(e) => { e.preventDefault(); send('wa'); }}>
      <fieldset aria-describedby="ct-service-n">
        <legend>What do you need?</legend>
        <div className="tiles">
          {services.map(({ t, img }, k) => (
            <label className={`tile ${f.service === t ? 'on' : ''} ${img ? '' : 'plain'}`} key={t}>
              <input id={k ? undefined : 'ct-service'} type="radio" name="service" value={t} checked={f.service === t} onChange={() => put('service', t)} />
              {img && <img src={thumb(img)} alt="" loading="lazy" decoding="async" />}
              <span>{t}</span>
            </label>
          ))}
        </div>
        <small id="ct-service-n" role={err('service') ? 'alert' : undefined}>{err('service')}</small>
      </fieldset>

      <fieldset>
        <legend>About the project</legend>
        <div className="two">
          <Field id="city" label="City" ok={ok('city')} hint="Where the event or shoot will be"><input type="text" {...bind('city')} autoComplete="address-level2" autoCapitalize="words" maxLength={40} /></Field>
          <Field id="date" label="Date you need it" err={err('date')} ok={ok('date')} hint="A rough date is fine"><input type="date" {...bind('date')} min={today()} /></Field>
        </div>
        <Field id="msg" label="Details" hint={`${f.msg.length} of ${MAX} characters`}><textarea rows={4} {...bind('msg')} maxLength={MAX} /></Field>
      </fieldset>

      <fieldset>
        <legend>How do we reach you?</legend>
        <div className="two">
          <Field id="name" label="Your name" need err={err('name')} ok={ok('name')}><input type="text" {...bind('name')} autoComplete="name" autoCapitalize="words" maxLength={60} required /></Field>
          <Field id="phone" label="Phone" need err={err('phone')} ok={ok('phone')}>
            <select aria-label="Country code" value={f.code} onChange={(e) => put('code', e.target.value)}>{CODES.map(([c, n]) => <option key={c} value={c}>{n}</option>)}</select>
            <input type="tel" inputMode="tel" {...bind('phone')} onChange={(e) => put('phone', e.target.value.replace(/[^\d\s-]/g, ''))} autoComplete="tel-national" maxLength={18} required />
          </Field>
        </div>
        <Field id="email" label="Email" err={err('email')} ok={ok('email')}><input type="email" inputMode="email" {...bind('email')} autoComplete="email" autoCapitalize="none" spellCheck={false} maxLength={80} /></Field>
      </fieldset>

      <div className="send">
        <p className="left" aria-live="polite">{missing.length ? `Still needed: ${missing.join(', ')}` : 'Ready to send'}</p>
        <div className="btns">
          <button type="submit" className="btn solid">Send on WhatsApp</button>
          <button type="button" className="btn" onClick={() => send('email')}>Send by email</button>
        </div>
        <div className="done" role="status">
          {sent && <p>{sent === 'wa' ? 'WhatsApp is opening. Tap send there to finish.' : 'Your email app is opening. Press send there to finish.'} If nothing opened, <button type="button" onClick={copy}>{copied ? 'message copied' : 'copy the message'}</button>.</p>}
        </div>
      </div>
    </form>
  );
}

/* ───────────── page (header: Navbar.jsx, footer: Footer.jsx) ───────────── */
export default function Contact() {
  useEffect(() => {
    const before = document.title;
    document.title = 'Contact | Dreamz Production House';
    if (!window.location.hash) window.scrollTo(0, 0);
    let alive = true;
    const re = () => alive && ScrollTrigger.refresh();
    window.addEventListener('load', re);
    const t = setTimeout(re, 200);
    document.fonts?.ready?.then(re);
    return () => { alive = false; document.title = before; window.removeEventListener('load', re); clearTimeout(t); };
  }, []);
  const root = useRef(null);
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.hero .im', { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'power4.inOut' });
      gsap.fromTo('.hero img', { scale: 1.2, yPercent: 0 }, { scale: 1.06, duration: 2.2, ease: 'power3.out' });
      gsap.fromTo('.hero .tx > *', { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.9, delay: 0.7, stagger: 0.1, ease: 'power3.out', clearProps: 'transform,opacity' });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <main className="ct" ref={root}>
      <style>{CSS}</style>
      <section className="hero" id="top">
        <div className="im" aria-hidden="true"><img src={IMG.runwayGroup} alt="" decoding="async" /></div>
        <div className="tx"><h1>Start your project</h1><p>Fill in the form, or call us now.</p></div>
      </section>
      <section className="ct-main">
        <Form />
        <aside aria-label="Contact details">
          <dl>
            <div><dt>Call</dt><dd>{BRAND.phones.map((p) => <a key={p.tel} href={`tel:${p.tel}`}>{p.display}</a>)}</dd></div>
            <div><dt>WhatsApp</dt><dd><a href={waLink('Hi Dreamz, I would like to know more.')} {...out}>Message us</a></dd></div>
            <div><dt>Email</dt><dd><a href={`mailto:${EMAIL}`}>{EMAIL}</a></dd></div>
            <div><dt>Studio</dt><dd><a href={MAP} {...out}>{BRAND.address}</a></dd></div>
          </dl>
          <iframe title={`Map: ${BRAND.address}`} src={`https://www.google.com/maps?q=${encodeURIComponent(BRAND.address)}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </aside>
      </section>
    </main>
  );
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,300..900&display=swap');
.ct{--pad:clamp(18px,3.4vw,56px);--ease:cubic-bezier(.7,0,.15,1);background:#000;color:#fff;font-family:'Archivo',system-ui,sans-serif;font-size:16px;line-height:1.6;overflow-x:clip;-webkit-font-smoothing:antialiased}
.ct,.ct *{box-sizing:border-box}
.ct :where(h1,h2,h3,p,ul,ol,dl,dd){margin:0;padding:0}
.ct :where(ul,ol){list-style:none}
.ct :where(img){display:block;width:100%;height:100%;object-fit:cover;object-position:50% 22%}
.ct :where(a){color:inherit;text-decoration:none}
.ct :where(button,input,select,textarea){font:inherit;color:inherit}
.ct :where(button){background:none;border:0;padding:0;cursor:pointer;text-align:left}
.ct :focus-visible{outline:2px solid currentColor;outline-offset:4px}
.ct h1,.ct h2{font-weight:700;line-height:1.08;letter-spacing:-.025em;text-wrap:balance}
.ct h1{font-size:clamp(34px,4.4vw,64px)}
.ct h2{font-size:clamp(28px,3.3vw,48px)}
.ct-sec{position:relative;padding:clamp(72px,8vw,124px) var(--pad)}
.ct .btns{display:flex;flex-wrap:wrap;gap:10px}
.ct .btn{display:inline-block;padding:14px 24px;border:1px solid #fff;font-weight:600;font-size:15px;line-height:1.3;transition:background-color .3s,color .3s}
.ct .btn.solid{background:#fff;color:#000}
@media (hover:hover){.ct .btn:hover{background:#fff;color:#000}.ct .btn.solid:hover{background:#000;color:#fff}}
.ct-foot{position:relative;z-index:1;background:#000;display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px 28px;padding:26px var(--pad);border-top:1px solid rgba(255,255,255,.35);font-size:15px}
.ct-foot .so{display:flex;flex-wrap:wrap;gap:22px}
.ct-foot a:hover{text-decoration:underline;text-underline-offset:5px}

.ct .hero{position:relative;height:62svh;min-height:400px;overflow:hidden;display:flex;align-items:flex-end}
.ct .hero .im{position:absolute;inset:0}
.ct .hero .im::after{content:'';position:absolute;inset:0;background:linear-gradient(to top,#000,rgba(0,0,0,.35) 52%,rgba(0,0,0,.3))}
.ct .hero .tx{position:relative;padding:110px var(--pad) 34px}
.ct .hero p{margin-top:10px;font-size:clamp(17px,1.35vw,20px)}
.ct-main{display:grid;grid-template-columns:minmax(0,8fr) minmax(0,4fr);gap:clamp(36px,6vw,100px);padding:clamp(28px,3.4vw,52px) var(--pad) clamp(64px,7vw,110px);align-items:start}

/* form. Every colour is set here on purpose, so global styles cannot hide the text */
.ct-form{display:grid;gap:clamp(44px,4.6vw,72px);color-scheme:dark}
.ct-form fieldset{border:0;margin:0;padding:0;min-width:0;display:grid;gap:20px}
.ct-form legend{padding:0;margin-bottom:18px;font-size:clamp(22px,2vw,30px);font-weight:700;line-height:1.15;letter-spacing:-.02em;color:#fff}
.ct-form .two{display:grid;grid-template-columns:1fr 1fr;gap:20px 22px;align-items:start}
.ct-form .tiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
.ct-form .tile{position:relative;aspect-ratio:1/1.12;overflow:hidden;cursor:pointer;background:#000}
.ct-form .tile.plain{border:1px solid rgba(255,255,255,.6)}
.ct-form .tile input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer;z-index:2}
.ct-form .tile img{position:absolute;inset:0;filter:brightness(.72);transition:filter .4s,transform .9s var(--ease)}
.ct-form .tile::after{content:'';position:absolute;inset:0;background:linear-gradient(to top,rgba(0,0,0,.85),transparent 58%);transition:box-shadow .3s}
.ct-form .tile span{position:absolute;z-index:1;left:0;right:0;bottom:0;padding:12px 14px;font-weight:700;font-size:clamp(15px,1.15vw,18px);line-height:1.2;color:#fff;transition:background-color .3s,color .3s}
.ct-form .tile.on span{background:#fff;color:#000}
.ct-form .tile.on img{filter:none;transform:scale(1.05)}
.ct-form .tile.on::after{box-shadow:inset 0 0 0 4px #fff}
.ct-form .tile:has(input:focus-visible){outline:3px solid #fff;outline-offset:3px}
@media (hover:hover){.ct-form .tile:hover img{filter:none;transform:scale(1.05)}}

.ct-form .fld label{display:block;margin-bottom:8px;font-size:16px;font-weight:650;line-height:1.35;color:#fff}
.ct-form .fld label span{font-weight:400;opacity:.8}
.ct-form .box{position:relative;display:flex;border:1px solid #9a9a9a;background:#000;transition:border-color .2s,background-color .2s,box-shadow .2s}
.ct-form .box :is(input,select,textarea){display:block;width:100%;min-width:0;min-height:54px;margin:0;padding:14px 42px 14px 16px;border:0;border-radius:0;outline:0;box-shadow:none;background:transparent;color:#fff;-webkit-text-fill-color:currentColor;caret-color:currentColor;font-size:17px;font-weight:500;line-height:1.4;appearance:none;-webkit-appearance:none;resize:vertical}
.ct-form .box textarea{min-height:124px;padding-right:16px}
.ct-form .box input[type=date]{padding-right:14px}
.ct-form .box select{flex:none;width:118px;padding-right:26px;cursor:pointer;border-right:1px solid #9a9a9a;font-size:16px;background:linear-gradient(45deg,transparent 50%,currentColor 50%) calc(100% - 15px) 55%/6px 6px no-repeat,linear-gradient(-45deg,transparent 50%,currentColor 50%) calc(100% - 9px) 55%/6px 6px no-repeat}
.ct-form .box option{background:#fff;color:#000}
.ct-form .box:hover{border-color:#fff}
/* the field you are typing in turns white */
.ct-form .box:focus-within{background:#fff;border-color:#fff;box-shadow:0 0 0 3px rgba(255,255,255,.35);color-scheme:light}
.ct-form .box:focus-within :is(input,select,textarea){color:#000}
.ct-form .box input:-webkit-autofill{-webkit-text-fill-color:#fff;box-shadow:inset 0 0 0 100px #000;caret-color:#fff}
.ct-form .box:focus-within input:-webkit-autofill{-webkit-text-fill-color:#000;box-shadow:inset 0 0 0 100px #fff;caret-color:#000}
.ct-form .ok .box:not(:has(input[type=date]))::after{content:'';position:absolute;right:17px;top:50%;width:7px;height:13px;border:solid #fff;border-width:0 2.5px 2.5px 0;transform:translateY(-62%) rotate(42deg);pointer-events:none}
.ct-form .ok .box:focus-within::after{border-color:#000}
.ct-form .bad .box{border-color:#fff;box-shadow:inset 0 -4px 0 #fff}
.ct-form .bad .box:focus-within{box-shadow:inset 0 -4px 0 #000,0 0 0 3px rgba(255,255,255,.35)}
.ct-form small{display:block;margin-top:7px;font-size:15px;line-height:1.35;color:#fff;opacity:.8}
.ct-form .fld small{min-height:1.35em}
.ct-form fieldset>small:empty{display:none}
.ct-form .bad small,.ct-form fieldset>small[role=alert]{font-weight:700;opacity:1}

.ct-form .send{border-top:1px solid rgba(255,255,255,.45);padding-top:24px;display:grid;gap:16px}
.ct-form .left{font-weight:600}
.ct-form .btn{padding:17px 28px;font-size:16px}
.ct-form .done button{font-weight:700;text-decoration:underline;text-underline-offset:4px;padding:4px 0}

/* details */
.ct aside{position:sticky;top:88px;display:grid;gap:26px}
.ct aside dl>div{padding:15px 0;border-top:1px solid rgba(255,255,255,.45)}
.ct aside dt{opacity:.85;font-size:15px}
.ct aside dd{display:grid;justify-items:start;font-size:clamp(17px,1.35vw,20px);font-weight:650;line-height:1.5}
.ct aside dd a{overflow-wrap:anywhere}
.ct aside dd a:hover{text-decoration:underline;text-underline-offset:5px}
.ct aside iframe{display:block;width:100%;height:300px;border:0;background:#1a1a1a;filter:invert(.92) hue-rotate(180deg)}

@media (max-width:999px){
  .ct-main{grid-template-columns:minmax(0,1fr)}
  .ct aside{position:static}
  .ct .hero{height:48svh;min-height:340px}
}
@media (max-width:599px){
  .ct-form .two{grid-template-columns:minmax(0,1fr)}
  .ct-form .tiles{grid-template-columns:1fr 1fr}
  .ct-form .tile{aspect-ratio:1/.86}
  .ct-form .btns{display:grid}
  .ct-form .btn{text-align:center}
}
@media (prefers-reduced-motion:reduce){.ct *{transition-duration:.01s!important}}
`;