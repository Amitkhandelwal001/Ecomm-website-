import { Link, NavLink } from 'react-router-dom';
import { useStore } from '../lib/storeContext';
import Icon from './Icon';
import { Logo } from './ui';

const STORE_LINKS = [
  ['/', 'Overview', 'dash'],
  ['/products', 'Products', 'box'],
  ['/categories', 'Categories', 'tag'],
  ['/orders', 'Orders', 'receipt'],
  ['/customers', 'Customers', 'users'],
];

export function NavLinks({ collapsed, onNavigate }) {
  const { db } = useStore();
  const openOrders = db.orders.filter((o) => o.status === 'pending' || o.status === 'processing').length;

  const item = ([to, label, icon]) => (
    <NavLink key={to} to={to} end={to === '/'} onClick={onNavigate} aria-label={collapsed ? label : undefined} title={collapsed ? label : undefined}>
      <Icon name={icon} />
      <span className="nav-l">{label}</span>
      {to === '/orders' && openOrders > 0 && <span className="nav-b num">{openOrders}</span>}
    </NavLink>
  );

  return (
    <>
      <div className="nav-sec">Store</div>
      {STORE_LINKS.map(item)}
      <div className="nav-sec">System</div>
      {item(['/settings', 'Settings', 'gear'])}
    </>
  );
}

function Sidebar() {
  const { collapsed, update } = useStore();
  const label = collapsed ? 'Expand sidebar' : 'Collapse sidebar';

  return (
    <aside className={`side ${collapsed ? 'col' : ''}`} aria-label="Main navigation">
      <div className="side-top">
        <Link to="/" aria-label="NEXORA Admin home" style={{ textDecoration: 'none' }}><Logo /></Link>
      </div>
      <nav className="nav"><NavLinks collapsed={collapsed} /></nav>
      <div className="side-foot">
        <div className="nav" style={{ padding: 0 }}>
          <button type="button" aria-label={label} title={collapsed ? label : undefined} onClick={() => update((s) => { s.collapsed = !s.collapsed; })}>
            <Icon name="panel" /><span className="nav-l">Collapse sidebar</span>
          </button>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
