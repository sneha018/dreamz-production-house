import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { NAV, BRAND, waLink } from '../data/content.js';
import { scrollToId } from '../lib/gsap.js';

/* the logo file sits in the public folder */
const LOGO = '/dreamz-logo.png.webp';

/* Links that open their own page. Everything else in NAV scrolls to its section on the home page. */
const PAGES = {
  about: '/about', services: '/services', divisions: '/services', shows: '/events', events: '/events',
  casting: '/casting', frames: '/gallery', gallery: '/gallery', contact: '/contact',
};
const LABELS = { '/about': 'About', '/services': 'Services', '/events': 'Events', '/casting': 'Casting', '/gallery': 'Gallery' };

/* these five always show, in this order; anything extra in NAV is added after them */
const ITEMS = Object.entries(LABELS).map(([href, label]) => ({ href, label }));
NAV.forEach((n) => {
  const href = PAGES[n.id] || `/#${n.id}`;
  if (!['top', 'home', 'contact', 'process'].includes(n.id) && !ITEMS.some((i) => i.href === href)) ITEMS.push({ href, label: n.label });
});

const clean = (p) => (p || '/').replace(/\/+$/, '') || '/';
const toTop = (smooth) => {
  if (window.__lenis) window.__lenis.scrollTo(0, smooth ? { duration: 1.2 } : { immediate: true, force: true });
  else window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
};

/* social icons, phone menu only: links come from BRAND.socials in content.js, WhatsApp from waLink */
const ICONS = [
  [/insta/i, <><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17 7h.01" strokeWidth="2.4" /></>],
  [/face/i, <path d="M15.5 4H14a3.5 3.5 0 0 0-3.5 3.5V21M7.5 12h7" />],
  [/you\s*tube/i, <><rect x="2.5" y="5.5" width="19" height="13" rx="3.5" /><path d="m10.3 9.3 4.7 2.7-4.7 2.7z" fill="currentColor" /></>],
  [/^x$|twit/i, <path d="M5 4.5 19 19.5M19 4.5 5 19.5" />],
  [/link/i, <path d="M5 10v9M5 5.5v.01M10 19v-9M10 14a4 4 0 0 1 8.5 0v5" />],
  [/whats/i, <path d="M4 20l1.3-4.3A8.2 8.2 0 1 1 8.6 19zM9 9.2c0 3.2 2.7 5.8 5.8 5.8" />],
];
const glyph = (name) => ICONS.find(([re]) => re.test(name.trim()))?.[1] || <path d="M10 14 20 4M13 4h7v7M18 14v6H4V6h6" />;
const SOCIAL = [...(BRAND.socials || []), { name: 'WhatsApp', href: waLink('Hi Dreamz, I would like to know more.') }].filter((x, i, all) => x.href && all.findIndex((y) => y.name === x.name) === i);
const Social = () => (
  <ul className="nv-social">
    {SOCIAL.map((x) => (
      <li key={x.name}><a href={x.href} target="_blank" rel="noopener noreferrer" aria-label={x.name} title={x.name}><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{glyph(x.name)}</svg></a></li>
    ))}
  </ul>
);

export default function Navbar({ show = true }) {
  const [open, setOpen] = useState(false);
  const [away, setAway] = useState(false);
  const [solid, setSolid] = useState(false);
  const root = useRef(null);
  const toggle = useRef(null);
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const path = clean(pathname);

  /* hides on the way down, returns on the way up */
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) > 4) setAway(y > last && y > 160);
      setSolid(y > 60);
      last = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* a new page starts at the top, or at its #section */
  useEffect(() => {
    setOpen(false);
    setAway(false);
    const id = decodeURIComponent(hash.slice(1));
    if (!id) { toTop(false); return; }
    const t = setTimeout(() => { if (document.getElementById(id)) scrollToId(id); }, 500);
    return () => clearTimeout(t);
  }, [pathname, hash]);

  /* every internal link on the site (footer and page buttons too) changes page without a reload */
  useEffect(() => {
    const onClick = (e) => {
      const a = e.target.closest?.('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if ((a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      const u = new URL(a.href, window.location.href);
      if (u.origin !== window.location.origin || !/^https?:$/.test(u.protocol)) return;
      if (/\.[a-z0-9]{2,5}$/i.test(u.pathname)) return; /* a file, not a page */
      e.preventDefault();
      setOpen(false);
      window.__lenis?.start?.();
      const same = clean(u.pathname) === clean(window.location.pathname) && u.search === window.location.search;
      if (same && (!u.hash || u.hash === window.location.hash)) {
        const id = decodeURIComponent(u.hash.slice(1));
        if (id && document.getElementById(id)) scrollToId(id); else toTop(true);
        return;
      }
      navigate(u.pathname + u.search + u.hash);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [navigate]);

  /* open menu: page stays still, Escape closes, Tab stays inside the header */
  useEffect(() => {
    if (!open) return;
    window.__lenis?.stop?.();
    document.documentElement.style.overflow = 'hidden';
    const key = (e) => {
      if (e.key === 'Escape') { setOpen(false); toggle.current?.focus(); }
      if (e.key === 'Tab') {
        const els = [...root.current.querySelectorAll('a[href],button')].filter((n) => n.offsetParent !== null && getComputedStyle(n).visibility !== 'hidden');
        const at = els.indexOf(document.activeElement);
        if (e.shiftKey && at <= 0) { e.preventDefault(); els[els.length - 1].focus(); }
        else if (!e.shiftKey && at === els.length - 1) { e.preventDefault(); els[0].focus(); }
      }
    };
    window.addEventListener('keydown', key);
    return () => {
      document.documentElement.style.overflow = '';
      window.removeEventListener('keydown', key);
      window.__lenis?.start?.();
    };
  }, [open]);

  const cur = (href) => (href === path ? 'page' : undefined);
  return (
    <header ref={root} className={`nv ${solid ? 'solid' : ''} ${away ? 'away' : ''} ${open ? 'open' : ''} ${show ? '' : 'off'}`}>
      <style>{CSS}</style>
      <button type="button" className="nv-shade" tabIndex={-1} aria-hidden="true" onClick={() => setOpen(false)} />
      <div className="nv-bar">
        <a className="nv-logo" href="/" aria-label="Dreamz Production House, home">
          <img src={LOGO} alt="Dreamz Production House" width="1020" height="264" decoding="async" />
        </a>
        <button type="button" className="nv-toggle" ref={toggle} onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="nv-menu">
          <span>{open ? 'Close' : 'Menu'}</span><i aria-hidden="true" />
        </button>
      </div>

      {/* computer: a panel on the right. phone: a short list under the bar */}
      <div className="nv-menu" id="nv-menu">
        <nav aria-label="Menu">
          {[{ href: '/', label: 'Home' }, ...ITEMS, { href: '/contact', label: 'Contact' }].map((n) => <a key={n.href} href={n.href} aria-current={cur(n.href)}>{n.label}</a>)}
        </nav>
        <div className="nv-call">
          {BRAND.phones.map((p) => <a key={p.tel} href={`tel:${p.tel}`}>{p.display}</a>)}
          <a href={waLink('Hi Dreamz, I would like to know more.')} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        </div>
        <Social />
      </div>
    </header>
  );
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,300..900&display=swap');
.nv{--e:cubic-bezier(.6,0,.2,1);--p:clamp(18px,3.4vw,56px);--h:96px;--logo:72px;position:fixed;inset:0 0 auto;z-index:120;color:#fff;font-family:'Archivo',system-ui,sans-serif;font-size:16px;line-height:1.3;-webkit-font-smoothing:antialiased;transition:transform .45s var(--e),opacity .5s}
.nv.solid{--h:78px;--logo:60px}
.nv *{box-sizing:border-box}
.nv ul{list-style:none;margin:0;padding:0}
.nv a{color:inherit;text-decoration:none}
.nv button{font:inherit;color:inherit;background:none;border:0;margin:0;padding:0;cursor:pointer}
.nv :focus-visible{outline:2px solid #fff;outline-offset:4px}
.nv.away:not(.open):not(:has(:focus-visible)){transform:translateY(-101%)}
.nv.off{opacity:0;pointer-events:none}
.nv::before{content:'';position:absolute;inset:0 0 auto;height:140px;background:linear-gradient(rgba(0,0,0,.75),transparent);pointer-events:none;transition:opacity .3s}
.nv.solid::before{opacity:0}
.nv-bar{position:relative;z-index:3;height:var(--h);padding:0 var(--p);display:flex;align-items:center;justify-content:space-between;gap:32px;transition:height .4s var(--e),background-color .3s}
.nv.solid .nv-bar{background:#000}
.nv.solid:not(.open) .nv-bar{box-shadow:0 1px 0 rgba(255,255,255,.18)}
.nv-logo{padding:8px 0;font-size:22px;letter-spacing:-.025em;white-space:nowrap}
.nv-logo img{display:block;height:var(--logo);width:auto;max-width:min(280px,42vw);object-fit:contain;transition:height .4s var(--e)}

.nv-toggle{display:flex;align-items:center;gap:14px;min-height:46px}
.nv .nv-toggle{font-weight:600}
.nv-toggle i{position:relative;width:30px;height:12px}
.nv-toggle i::before,.nv-toggle i::after{content:'';position:absolute;left:0;top:1px;width:100%;height:2px;background:#fff;transition:transform .35s var(--e)}
.nv-toggle i::after{top:9px}
.nv.open .nv-toggle i::before{transform:translateY(4px) rotate(45deg)}
.nv.open .nv-toggle i::after{transform:translateY(-4px) rotate(-45deg)}

.nv .nv-shade{position:absolute;z-index:1;inset:0 0 auto;height:100vh;height:100dvh;background:rgba(0,0,0,.6);opacity:0;visibility:hidden;cursor:default;transition:opacity .35s,visibility 0s .35s}
.nv.open .nv-shade{opacity:1;visibility:visible;transition:opacity .35s}

/* computer: panel on the right */
.nv-menu{position:absolute;z-index:2;top:0;right:0;width:min(440px,42vw);height:100vh;height:100dvh;overflow:auto;background:#000;padding:calc(var(--h) + 14px) var(--p) 32px 40px;display:flex;flex-direction:column;visibility:hidden;transform:translateX(100%);transition:transform .45s var(--e),visibility 0s .45s}
.nv.open .nv-menu{visibility:visible;transform:none;transition:transform .5s var(--e)}
.nv.open.solid .nv-bar{background:linear-gradient(90deg,#000 calc(100% - min(440px,42vw)),transparent 0)}
.nv-menu nav a{display:block;padding:15px 0;border-bottom:1px solid rgba(255,255,255,.22);font-size:21px;font-weight:500;line-height:1.3;transition:padding-left .3s var(--e)}
.nv-menu nav a[aria-current]{font-weight:750}
@media (hover:hover){.nv-menu nav a:hover{padding-left:12px}.nv-call a:hover{text-decoration:underline;text-underline-offset:5px}}
.nv-call{margin-top:auto;padding-top:28px;display:grid;justify-items:start}
.nv-call a{padding:6px 0;font-weight:500}
.nv-social{display:none}

/* phone and tablet: short list under the bar, with the social icons */
@media (max-width:959px){
  .nv,.nv.solid{--h:66px;--logo:44px}
  .nv-logo{font-size:19px}
  .nv-logo img{max-width:none}
  .nv-toggle span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  .nv .nv-toggle{width:44px;height:44px;min-height:0;justify-content:center;margin-right:-8px}
  .nv-toggle i{width:27px}
  .nv.open .nv-bar,.nv.open.solid .nv-bar{background:#000}
  .nv-menu{top:100%;left:0;width:auto;height:auto;max-height:calc(100dvh - var(--h));padding:2px var(--p) 16px;border-bottom:1px solid rgba(255,255,255,.25);transform:none;clip-path:inset(0 0 100% 0);transition:clip-path .4s var(--e),visibility 0s .4s}
  .nv.open .nv-menu{clip-path:inset(0);transition:clip-path .45s var(--e)}
  .nv-menu nav a{padding:14px 0;font-size:18px}
  .nv-call{display:none}
  .nv-social{display:flex;gap:4px;padding-top:14px!important;margin-left:-12px!important}
  .nv-social a{display:grid;place-items:center;width:48px;height:48px}
  .nv-social svg{display:block;width:24px;height:24px}
}
@media (prefers-reduced-motion:reduce){.nv,.nv *{transition-duration:.01s!important;transition-delay:0s!important}}
`;