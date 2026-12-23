// Building blocks used on every page.
import { Link } from 'react-router-dom';
import Icon from './Icon';
import { artSVG } from '../lib/art';
import { avatarColor, initials } from '../lib/format';

const STATUS = {
  active: ['Active', 'success'], draft: ['Draft', 'neutral'], archived: ['Archived', 'warning'],
  hidden: ['Hidden', 'neutral'], pending: ['Pending', 'warning'], processing: ['Processing', 'info'],
  shipped: ['Shipped', 'primary'], delivered: ['Delivered', 'success'], cancelled: ['Cancelled', 'error'],
  paid: ['Paid', 'success'], refunded: ['Refunded', 'neutral'], inactive: ['Inactive', 'neutral'],
  suspended: ['Suspended', 'error'], in: ['In stock', 'success'], low: ['Low stock', 'warning'],
  out: ['Out of stock', 'error'],
};

export function StatusChip({ status, label }) {
  const [text, tone] = STATUS[status] || [status, 'neutral'];
  return (
    <span className={`chip ${tone}`}>
      <span className="dot" aria-hidden="true" />
      {label || text}
    </span>
  );
}

export function Button({
  children, variant = 'contained', color = 'primary', size, full, icon, iconEnd,
  busy, busyLabel, to, className = '', disabled, type = 'button', ...rest
}) {
  const cls = `btn v-${variant} c-${color} ${size ? 's-' + size : ''} ${full ? 'full' : ''} ${className}`;
  const content = (
    <>
      {busy ? <span className="spin" aria-hidden="true" /> : icon && <Icon name={icon} size={18} />}
      {busy && busyLabel ? busyLabel : children}
      {iconEnd && !busy && <Icon name={iconEnd} size={18} />}
    </>
  );
  if (to) return <Link className={cls} to={to} {...rest}>{content}</Link>;
  return (
    <button type={type} className={cls} disabled={disabled || busy} aria-busy={busy || undefined} {...rest}>
      {content}
    </button>
  );
}

export function IconButton({ icon, label, tip = true, badge, className = '', size = 20, to, ...rest }) {
  const props = {
    className: `ibtn ${className}`, 'aria-label': label, 'data-tip': tip ? label : undefined, ...rest,
  };
  const content = (
    <>
      <Icon name={icon} size={size} />
      {badge ? <span className="badge">{badge}</span> : null}
    </>
  );
  return to ? <Link to={to} {...props}>{content}</Link> : <button type="button" {...props}>{content}</button>;
}

export function Logo({ children }) {
  return (
    <span className="logo">
      <span className="logo-mark">
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3 13V3l10 10V3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="logo-text">NEXORA{children}</span>
    </span>
  );
}

export function Avatar({ name, size = '' }) {
  return (
    <span className={`av ${size}`} style={{ background: avatarColor(name) }} aria-hidden="true">
      {initials(name)}
    </span>
  );
}

export function Art({ art, label = '' }) {
  return <span className="art-svg" dangerouslySetInnerHTML={{ __html: artSVG(art, 0, label) }} />;
}

export function Thumb({ art, size = '' }) {
  return <span className={`thumb ${size}`} aria-hidden="true">{art && <Art art={art} />}</span>;
}

// ---- Form fields: pass a form from useForm() and the key it controls ----

export function Field({ form, k, label, help, max, area, rows = 4, prefix, suffix, required, className = '', type = 'text', disabled, ...rest }) {
  const id = `f-${k}`;
  const value = form.values[k] ?? '';
  const error = form.errors[k];
  const hint = error || help || max;
  const props = {
    id, name: k, value, disabled, maxLength: max,
    onChange: (e) => form.set(k, e.target.value),
    'aria-invalid': error ? true : undefined,
    'aria-describedby': hint ? `${id}-help` : undefined,
    'aria-required': required || undefined,
    ...rest,
  };
  return (
    <div className={`fld ${className}`}>
      <label htmlFor={id}>{label}{required && <span className="req" aria-hidden="true"> *</span>}</label>
      <div className={`ctl ${area ? 'area' : ''} ${error ? 'err' : ''} ${disabled ? 'dis' : ''}`}>
        {prefix && <span className="adorn">{prefix}</span>}
        {area ? <textarea rows={rows} {...props} /> : <input type={type} {...props} />}
        {suffix}
      </div>
      {hint && (
        <p className={`help ${error ? 'err' : ''}`} id={`${id}-help`}>
          <span>{error || help}</span>
          {max && !error && <span className="num">{String(value).length}/{max}</span>}
        </p>
      )}
    </div>
  );
}

export function SelectField({ form, k, label, options, placeholder, required, className = '' }) {
  const id = `f-${k}`;
  const error = form.errors[k];
  return (
    <div className={`fld ${className}`}>
      <label htmlFor={id}>{label}{required && <span className="req" aria-hidden="true"> *</span>}</label>
      <div className={`ctl sel ${error ? 'err' : ''}`}>
        <select id={id} value={form.values[k] ?? ''} onChange={(e) => form.set(k, e.target.value)} aria-invalid={error ? true : undefined}>
          {placeholder && <option value="">{placeholder}</option>}
          {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>
      {error && <p className="help err">{error}</p>}
    </div>
  );
}

export function Toggle({ checked, onChange, children, kind = 'check', ...rest }) {
  return (
    <label className={kind}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} {...rest} />
      {children && <span>{children}</span>}
    </label>
  );
}

export function Select({ value, onChange, options, label, width }) {
  return (
    <div className="ctl sel" style={{ width }}>
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  );
}

export function SearchBox({ value, onChange, placeholder, ...rest }) {
  return (
    <div className="ctl search">
      <span className="adorn"><Icon name="search" size={18} /></span>
      <input type="text" aria-label={placeholder} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} autoComplete="off" {...rest} />
      {value && <IconButton icon="x" size={16} label="Clear search" tip={false} className="sm" onClick={() => onChange('')} />}
    </div>
  );
}

// ---- Page furniture ----

export function PageHeader({ title, subtitle, back, children, chips }) {
  return (
    <div className="ph">
      <div className="row g12">
        {back && <IconButton icon="arrowL" label={back.label} to={back.to} className="outlined" />}
        <div className="stack">
          <div className="row g8 wrap"><h1 className="t-h3">{title}</h1>{chips}</div>
          <p className="t-body2 muted">{subtitle}</p>
        </div>
      </div>
      {children && <div className="row g8 wrap">{children}</div>}
    </div>
  );
}

export function Card({ title, sub, action, children, className = '' }) {
  return (
    <section className={`card ${className}`}>
      {title && (
        <div className="card-h">
          <div className="stack"><h2 className="t-h6">{title}</h2>{sub && <span className="t-small muted">{sub}</span>}</div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Empty({ icon = 'box', tone = '', title, children, action }) {
  return (
    <div className="empty">
      <div className={`ei ${tone}`}><Icon name={icon} size={26} /></div>
      <h3 className="t-h6">{title}</h3>
      <p>{children}</p>
      {action && <div className="row g8" style={{ marginTop: 8 }}>{action}</div>}
    </div>
  );
}

export function Tabs({ items, value, onChange, label }) {
  return (
    <div className="tabs" role="tablist" aria-label={label}>
      {items.map(([v, l, count]) => (
        <button key={v} type="button" role="tab" aria-selected={v === value} onClick={() => onChange(v)}>
          {l}{count != null && <span className="cnt num">{count}</span>}
        </button>
      ))}
    </div>
  );
}

export function SortTh({ label, k, sort, onSort, className = '' }) {
  const on = sort.k === k;
  const flip = () => onSort({ k, d: on && sort.d === 'asc' ? 'desc' : on ? 'asc' : 'desc' });
  return (
    <th className={className} aria-sort={on ? (sort.d === 'asc' ? 'ascending' : 'descending') : undefined}>
      <button type="button" className={`sortb ${on ? 'on' : ''}`} onClick={flip}>
        {label}<Icon name={on ? (sort.d === 'asc' ? 'arrowUp' : 'arrowDown') : 'sort'} size={14} />
      </button>
    </th>
  );
}

export function Pager({ total, page, per, onPage, onPer }) {
  const pages = Math.max(1, Math.ceil(total / per));
  return (
    <div className="pag">
      <label className="row g8">Rows per page
        <select value={per} onChange={(e) => onPer(+e.target.value)}>
          {[5, 10, 25].map((n) => <option key={n}>{n}</option>)}
        </select>
      </label>
      <span className="num">{total ? (page - 1) * per + 1 : 0}–{Math.min(total, page * per)} of {total}</span>
      <div className="row g4">
        <IconButton icon="chevL" label="Previous page" tip={false} className="sm" disabled={page <= 1} onClick={() => onPage(page - 1)} />
        <IconButton icon="chevR" label="Next page" tip={false} className="sm" disabled={page >= pages} onClick={() => onPage(page + 1)} />
      </div>
    </div>
  );
}
