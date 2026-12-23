import Magnetic from './Magnetic.jsx';

/* Pill button with a fill that rises on hover.
   variant: 'gold' (solid gold) · 'line' (outline) · 'light' (solid off-white) */
const styles = {
  gold: 'border-gold bg-gold text-ink before:bg-bone',
  line: 'border-bone/30 text-bone before:bg-gold hover:border-gold hover:text-ink',
  light: 'border-bone bg-bone text-ink before:bg-gold',
};

export default function Button({ as: Tag = 'button', variant = 'line', children, className = '', icon = '→', ...rest }) {
  return (
    <Magnetic>
      <Tag
        className={`group relative isolate inline-flex min-h-[52px] items-center gap-3 overflow-hidden rounded-full border px-7 text-[13px] font-medium uppercase tracking-[0.16em] transition-colors duration-500 ease-luxe before:absolute before:inset-0 before:-z-10 before:translate-y-full before:rounded-full before:transition-transform before:duration-500 before:ease-luxe hover:before:translate-y-0 ${styles[variant]} ${className}`}
        {...rest}
      >
        <span>{children}</span>
        {icon ? (
          <span aria-hidden="true" className="transition-transform duration-500 ease-luxe group-hover:translate-x-1">
            {icon}
          </span>
        ) : null}
      </Tag>
    </Magnetic>
  );
}
