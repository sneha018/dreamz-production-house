import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BRAND, DIVISIONS, waLink } from '../data/content.js';
import { gsap, prefersReducedMotion } from '../lib/gsap.js';
import Button from './ui/Button.jsx';

const EMPTY = { name: '', email: '', phone: '', service: '', message: '' };

/* "Let's Talk": inquiry form + contact details.
   There is no server yet, so sending opens WhatsApp (or email, if BRAND.email is set)
   with the message already written. Connect a backend later in handleSubmit. */
export default function Contact() {
  const root = useRef(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  /* "Enquire" buttons in the divisions section pre-select a service */
  useEffect(() => {
    const on = (e) => setForm((f) => ({ ...f, service: e.detail }));
    window.addEventListener('dz:enquire', on);
    return () => window.removeEventListener('dz:enquire', on);
  }, []);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      gsap.from('.ct-big > span > span', { yPercent: 110, duration: 1.4, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: '.ct-big', start: 'top 85%' } });
      gsap.from('.ct-field', { y: 30, opacity: 0, duration: 1, stagger: 0.07, ease: 'expo.out', scrollTrigger: { trigger: '.ct-form', start: 'top 85%' } });
    }, root);
    return () => ctx.revert();
  }, []);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Please add your name.';
    if (!form.email.trim() && !form.phone.trim()) e.phone = 'Add a phone number or an email so we can reply.';
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'This email doesn’t look right.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const message = () => {
    const service = DIVISIONS.find((d) => d.id === form.service)?.title || 'General enquiry';
    return [
      `Hello Dreamz, I'm ${form.name}.`,
      `Interested in: ${service}`,
      form.phone && `Phone: ${form.phone}`,
      form.email && `Email: ${form.email}`,
      form.message && `\n${form.message}`,
    ]
      .filter(Boolean)
      .join('\n');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    window.open(waLink(message()), '_blank', 'noopener');
    setSent(true);
  };

  const mailHref = BRAND.email ? `mailto:${BRAND.email}?subject=${encodeURIComponent('Enquiry from the website')}&body=${encodeURIComponent(message())}` : '';

  const field = 'ct-field block border-b border-smoke pb-3 pt-5 transition-colors focus-within:border-bone';
  const label = 'block text-[11px] uppercase tracking-[0.22em] text-mute';
  const input = 'mt-2 w-full bg-transparent text-[17px] text-bone outline-none placeholder:text-bone/25';

  return (
    <section ref={root} id="contact" className="theme-light relative z-10 bg-ink py-24 sm:py-32" aria-labelledby="contact-title">
      <div className="container-luxe">
        <p className="eyebrow" data-fade="">Contact</p>
        <h2 id="contact-title" className="ct-big mt-6 font-display text-[3rem] leading-[0.95] tracking-[-0.03em] sm:text-[4.5rem] lg:text-[6rem]">
          <span className="line-mask"><span>Let’s</span></span>
          <span className="line-mask"><span className="italic text-gold-sheen">Talk.</span></span>
        </h2>

        <div className="mt-16 grid gap-16 lg:mt-24 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-24">
          {/* details */}
          <div className="space-y-10 text-[15px]" data-fade="">
            <p className="max-w-sm leading-7 text-mute">
              Planning a show, a film, a campaign or a casting call? Tell us a little about it and we’ll come back to you.
            </p>
            <div>
              <p className={label}>Call</p>
              {BRAND.phones.map((p) => (
                <a key={p.tel} href={`tel:${p.tel}`} className="mt-2 block font-display text-xl transition-colors hover:text-mute">{p.display}</a>
              ))}
            </div>
            <div>
              <p className={label}>WhatsApp</p>
              <a href={waLink()} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block border-b border-bone/30 pb-1 transition-colors hover:border-bone">Message us on WhatsApp ↗</a>
            </div>
            {BRAND.email ? (
              <div>
                <p className={label}>Email</p>
                <a href={`mailto:${BRAND.email}`} className="mt-2 inline-block border-b border-bone/30 pb-1">{BRAND.email}</a>
              </div>
            ) : null}
            <div>
              <p className={label}>Studio</p>
              <p className="mt-2 max-w-xs leading-7 text-bone/80">{BRAND.address}</p>
            </div>
          </div>

          {/* form */}
          <form className="ct-form rounded-[24px] border border-smoke bg-coal/60 p-6 sm:p-10" onSubmit={handleSubmit} noValidate>
            <div className="grid gap-x-8 sm:grid-cols-2">
              <label className={field}>
                <span className={label}>Name *</span>
                <input className={input} id="ct-name" name="name" autoComplete="name" value={form.name} onChange={set('name')} placeholder="Your full name" aria-invalid={!!errors.name} />
                {errors.name && <span className="mt-2 block text-[13px] text-bone/70">{errors.name}</span>}
              </label>
              <label className={field}>
                <span className={label}>Email</span>
                <input className={input} id="ct-email" name="email" type="email" autoComplete="email" value={form.email} onChange={set('email')} placeholder="you@example.com" aria-invalid={!!errors.email} />
                {errors.email && <span className="mt-2 block text-[13px] text-bone/70">{errors.email}</span>}
              </label>
              <label className={field}>
                <span className={label}>Phone</span>
                <input className={input} id="ct-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} placeholder="+91" aria-invalid={!!errors.phone} />
                {errors.phone && <span className="mt-2 block text-[13px] text-bone/70">{errors.phone}</span>}
              </label>
              <label className={field}>
                <span className={label}>Service interested in</span>
                <select className={`${input} appearance-none bg-[url("data:image/svg+xml,%3Csvg_xmlns='http://www.w3.org/2000/svg'_width='12'_height='8'%3E%3Cpath_d='M1_1l5_5_5-5'_fill='none'_stroke='%230a0a0a'/%3E%3C/svg%3E")] bg-[length:12px_8px] bg-[right_4px_center] bg-no-repeat pr-8`} id="ct-service" name="service" value={form.service} onChange={set('service')}>
                  <option value="" className="bg-coal">Choose a division</option>
                  {DIVISIONS.map((d) => (
                    <option key={d.id} value={d.id} className="bg-coal">{d.title}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className={`${field} mt-2`}>
              <span className={label}>Message</span>
              <textarea className={`${input} min-h-[110px] resize-y`} id="ct-message" name="message" value={form.message} onChange={set('message')} placeholder="Tell us about your project, dates and city." />
            </label>

            <div className="ct-field mt-9 flex flex-wrap items-center gap-5">
              <Button type="submit" variant="light">Send on WhatsApp</Button>
              {mailHref ? (
                <a href={mailHref} className="text-[12px] uppercase tracking-[0.18em] text-mute hover:text-bone">or send by email</a>
              ) : null}
            </div>
            <p className={`mt-6 text-[14px] text-bone/80 transition-opacity duration-500 ${sent ? 'opacity-100' : 'opacity-0'}`} role="status">
              {sent ? 'WhatsApp opened with your message. Press send there and we’ll reply soon.' : ''}
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
