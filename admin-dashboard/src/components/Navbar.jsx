import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '../lib/storeContext';
import { byId, notifications, priceOf } from '../lib/selectors';
import { ago, money } from '../lib/format';
import Icon from './Icon';
import Menu from './Menu';
import { Avatar, Button, IconButton, SearchBox, Thumb } from './ui';

const TITLES = {
  products: 'Products', categories: 'Categories', orders: 'Orders', customers: 'Customers', settings: 'Settings',
};

function Breadcrumbs() {
  const [section, id] = useLocation().pathname.split('/').filter(Boolean);
  const trail = [['Admin', '/']];
  if (!section) trail.push(['Overview']);
  else trail.push([TITLES[section] || 'Not found', `/${section}`]);
  if (id) trail.push([section === 'products' ? (id === 'new' ? 'Add product' : 'Edit product') : id]);

  return (
    <nav aria-label="Breadcrumb" className="crumbs-top">
      <ol className="crumbs">
        {trail.map(([label, to], i) => (i === trail.length - 1
          ? <li key={label} aria-current="page">{label}</li>
          : (
            <li key={label} className="row" style={{ gap: 6 }}>
              <Link to={to}>{label}</Link><Icon name="chevR" size={14} />
            </li>
          )))}
      </ol>
    </nav>
  );
}

function GlobalSearch({ mobileOpen, onDone }) {
  const { db } = useStore();
  const navigate = useNavigate();
  const [text, setText] = useState('');
  const q = text.trim().toLowerCase();
  const has = (...s) => s.join(' ').toLowerCase().includes(q);

  const go = (to) => { setText(''); onDone(); navigate(to); };
  const nameOf = (o) => byId(db.customers, o.customerId)?.name || 'Guest';

  const products = q ? db.products.filter((p) => has(p.name, p.sku)).slice(0, 4) : [];
  const orders = q ? db.orders.filter((o) => has(o.id, nameOf(o))).slice(0, 4) : [];
  const customers = q ? db.customers.filter((c) => has(c.name, c.email)).slice(0, 4) : [];
  const row = (key, to, lead, title, sub) => (
    <button key={key} type="button" onClick={() => go(to)}>
      {lead}
      <span className="stack"><b className="t-body2">{title}</b><span className="t-cap muted">{sub}</span></span>
    </button>
  );

  return (
    <div
      className={`gs ${mobileOpen ? 'on' : ''}`}
      onKeyDown={(e) => { if (e.key === 'Escape') { setText(''); onDone(); } }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) { setText(''); onDone(); } }}
    >
      <SearchBox key={String(mobileOpen)} autoFocus={mobileOpen} value={text} onChange={setText} placeholder="Search products, orders, customers" />
      {q && (
        <div className="gs-pop" onMouseDown={(e) => e.preventDefault()}>
          {products.length > 0 && <div className="grp">Products</div>}
          {products.map((p) => row(p.id, `/products/${p.id}`, <Thumb art={p.art} />, p.name, `${p.sku} · ${money(priceOf(p))}`))}
          {orders.length > 0 && <div className="grp">Orders</div>}
          {orders.map((o) => row(o.id, `/orders/${o.id}`,
            <span className="thumb" style={{ display: 'grid', placeItems: 'center' }}><Icon name="receipt" size={18} /></span>,
            o.id, `${nameOf(o)} · ${money(o.total)}`))}
          {customers.length > 0 && <div className="grp">Customers</div>}
          {customers.map((c) => row(c.id, `/customers?customer=${c.id}`, <Avatar name={c.name} />, c.name, c.email))}
          {!products.length && !orders.length && !customers.length && (
            <p className="t-small muted" style={{ padding: 12, margin: 0 }}>
              No results for “{text}”. Try a product name, SKU, order ID or customer.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function Navbar({ onMenu }) {
  const { db, user, notif, read, isDark, update, notify, signOut } = useStore();
  const navigate = useNavigate();
  const [mobileSearch, setMobileSearch] = useState(false);

  const alerts = notif.inapp ? notifications(db, notif) : [];
  const unread = alerts.filter((n) => !read.includes(n.id)).length;

  return (
    <header className="top">
      <IconButton icon="menu" label="Open navigation" tip={false} className="menu-btn" onClick={onMenu} />
      <Breadcrumbs />
      <div className="f1" />
      <GlobalSearch mobileOpen={mobileSearch} onDone={() => setMobileSearch(false)} />
      <IconButton icon="search" label="Search" tip={false} className="hide-wide" onClick={() => setMobileSearch(true)} />
      <IconButton
        icon={isDark ? 'sun' : 'moon'}
        label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
        onClick={() => update((s) => { s.theme = isDark ? 'light' : 'dark'; })}
      />

      <Menu width={320} trigger={(p) => <IconButton icon="bell" label="Notifications" badge={unread} {...p} />}>
        {(close) => (
          <>
            <div className="mh row between g8">
              <b>Notifications</b>
              {unread > 0 && (
                <Button variant="text" size="sm" onClick={() => { update((s) => { s.read = alerts.map((n) => n.id); }); close(); }}>
                  Mark all read
                </Button>
              )}
            </div>
            {alerts.slice(0, 8).map((n) => (
              <button key={n.id} type="button" className="mi" role="menuitem" style={{ alignItems: 'flex-start' }} onClick={() => { close(); navigate(n.to); }}>
                <Icon name={n.icon} size={18} />
                <span className="stack f1">
                  <span style={{ fontWeight: read.includes(n.id) ? 400 : 600 }}>{n.title}</span>
                  <span className="t-cap muted">{n.sub} · {ago(n.at)}</span>
                </span>
                {!read.includes(n.id) && <i className="dotc" style={{ background: 'var(--primary-main)', marginTop: 6 }} />}
              </button>
            ))}
            {!alerts.length && <p className="t-small muted" style={{ padding: '8px 10px' }}>You’re all caught up.</p>}
          </>
        )}
      </Menu>

      <Menu trigger={(p) => (
        <button type="button" className="ibtn" aria-label={`Account menu for ${user.name}`} {...p}><Avatar name={user.name} /></button>
      )}
      >
        {(close) => {
          const go = (to) => { close(); navigate(to); };
          return (
            <>
              <div className="mh row g12">
                <Avatar name={user.name} />
                <div className="stack">
                  <b className="t-body2">{user.name}</b>
                  <span className="t-cap muted" style={{ overflowWrap: 'anywhere' }}>{user.email}</span>
                </div>
              </div>
              <hr />
              <button type="button" className="mi" role="menuitem" onClick={() => go('/settings?tab=profile')}><Icon name="user" size={18} />Profile</button>
              <button type="button" className="mi" role="menuitem" onClick={() => go('/settings?tab=business')}><Icon name="gear" size={18} />Settings</button>
              <hr />
              <button type="button" className="mi" role="menuitem" onClick={() => { close(); signOut(); notify('Signed out'); }}><Icon name="logout" size={18} />Sign out</button>
            </>
          );
        }}
      </Menu>
    </header>
  );
}

export default Navbar;
