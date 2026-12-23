import { useMemo, useState } from 'react';
import { useStore } from '../lib/storeContext';
import { LOW_STOCK, isLowStock, overview, stockState } from '../lib/selectors';
import { greeting, money, plural } from '../lib/format';
import Icon from '../components/Icon';
import OrdersTable from '../components/OrdersTable';
import RevenueChart from '../components/RevenueChart';
import { Button, Card, Empty, PageHeader, Select, StatusChip, Thumb } from '../components/ui';

const STATUS_COLOR = {
  pending: 'var(--warning-main)', processing: 'var(--info-main)', shipped: 'var(--primary-main)',
  delivered: 'var(--success-main)', cancelled: 'var(--text-disabled)',
};
const STATUS_NAME = {
  pending: 'Pending', processing: 'Processing', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled',
};

function Kpi({ label, value, icon, trend, badge, note }) {
  return (
    <div className="card kpi">
      <div className="row between"><span className="t-small muted" style={{ fontWeight: 500 }}>{label}</span><span className="muted"><Icon name={icon} size={18} /></span></div>
      <div className="v num">{value}</div>
      <div className="row g8 wrap">
        <span className={`delta ${trend}`}>
          {trend !== 'flat' && <Icon name={trend === 'up' ? 'arrowUp' : 'arrowDown'} size={12} stroke={2.4} />}{badge}
        </span>
        <span className="t-cap muted">{note}</span>
      </div>
    </div>
  );
}

// Percentage change against the previous period.
const change = (now, before) => {
  if (before === 0) return now > 0 ? { trend: 'up', badge: 'New' } : { trend: 'flat', badge: '0%' };
  const pct = Math.round(((now - before) / before) * 1000) / 10;
  return { trend: pct > 0 ? 'up' : pct < 0 ? 'down' : 'flat', badge: `${Math.abs(pct)}%` };
};

function Dashboard() {
  const { db, user } = useStore();
  const [days, setDays] = useState(30);
  const st = useMemo(() => overview(db, days), [db, days]);

  const versus = `vs previous ${days} days`;
  const low = db.products.filter(isLowStock).sort((a, b) => a.stock - b.stock);
  const recent = [...db.orders].sort((a, b) => b.createdAt - a.createdAt).slice(0, 6);

  return (
    <>
      <PageHeader title={`${greeting()}, ${user.name.split(' ')[0]}`} subtitle={`Here is how NEXORA is doing over the last ${days} days.`}>
        <Select label="Date range" width={170} value={days} onChange={(v) => setDays(+v)} options={[[7, 'Last 7 days'], [30, 'Last 30 days'], [90, 'Last 90 days']]} />
        <Button icon="plus" to="/products/new">Add product</Button>
      </PageHeader>

      <section className="kpis" aria-label="Key metrics">
        <Kpi label="Total revenue" icon="trend" value={money(st.revenue)} {...change(st.revenue, st.prevRevenue)} note={versus} />
        <Kpi label="Total orders" icon="receipt" value={st.orders} {...change(st.orders, st.prevOrders)} note={versus} />
        <Kpi label="Total customers" icon="users" value={db.customers.length} trend={st.newCustomers ? 'up' : 'flat'} badge={`${st.newCustomers} new`} note="in this period" />
        <Kpi label="Active products" icon="box" value={st.activeProducts} trend={st.newProducts ? 'up' : 'flat'} badge={`${st.newProducts} added`} note={`${db.products.filter((p) => p.status === 'draft').length} in draft`} />
      </section>

      <div className="dash">
        <section className="card span8">
          <div className="card-h nob">
            <div className="stack"><h2 className="t-h6">Revenue trend</h2><span className="t-small muted">Cumulative revenue, excluding cancelled orders</span></div>
            <div className="legend">
              <span><i className="dotc" style={{ background: 'var(--primary-main)' }} />This period</span>
              <span><i style={{ width: 14, borderTop: '2px dashed var(--text-disabled)', display: 'inline-block' }} />Previous period</span>
            </div>
          </div>
          <div className="card-b" style={{ paddingTop: 8 }}><RevenueChart cur={st.curSeries} prev={st.prevSeries} from={st.from} /></div>
        </section>

        <section className="card span4">
          <div className="card-h nob"><div className="stack"><h2 className="t-h6">Order status</h2><span className="t-small muted">{plural(st.orders, 'order')} in this period</span></div></div>
          <div className="card-b stack g16">
            <div className="sbar" aria-hidden="true">
              {st.byStatus.filter(([, n]) => n).map(([s, n]) => <i key={s} style={{ flex: n, background: STATUS_COLOR[s] }} />)}
              {!st.orders && <i style={{ flex: 1, background: 'var(--divider)' }} />}
            </div>
            <div>
              {st.byStatus.map(([s, n]) => (
                <div className="srow" key={s}>
                  <i className="dotc" style={{ background: STATUS_COLOR[s] }} />
                  <span>{STATUS_NAME[s]}</span>
                  <span className="num t-small muted">{Math.round((n / (st.orders || 1)) * 100)}%</span>
                  <b className="num" style={{ minWidth: 24, textAlign: 'right' }}>{n}</b>
                </div>
              ))}
            </div>
          </div>
        </section>

        <Card className="span8" title="Recent orders" action={<Button variant="text" size="sm" iconEnd="arrowR" to="/orders">View all</Button>}>
          <OrdersTable rows={recent} compact />
        </Card>

        <Card className="span4" title="Top-selling products" action={<span className="t-cap muted">By revenue</span>}>
          {st.top.map(({ product, units, revenue }, i) => (
            <div className="list-row" key={product.id}>
              <span className="t-small muted num" style={{ width: 14 }}>{i + 1}</span>
              <Thumb art={product.art} />
              <div className="stack f1"><b className="t-body2" style={{ fontWeight: 600 }}>{product.name}</b><span className="t-cap muted">{plural(units, 'unit')} sold</span></div>
              <b className="num t-body2">{money(revenue)}</b>
            </div>
          ))}
          {!st.top.length && <Empty icon="trend" title="No sales yet">Sales in this period will appear here.</Empty>}
        </Card>

        <section className="card span12">
          <div className="card-h">
            <div className="row g12 wrap"><h2 className="t-h6">Low-stock alerts</h2><span className="chip warning">{plural(low.length, 'product')} at or below {LOW_STOCK} units</span></div>
            <Button variant="text" size="sm" iconEnd="arrowR" to="/products">Manage inventory</Button>
          </div>
          {low.length ? (
            <div className="tbl-wrap">
              <table className="tbl">
                <thead><tr><th>Product</th><th className="hide-md">SKU</th><th>Stock</th><th className="r">Action</th></tr></thead>
                <tbody>
                  {low.map((p) => (
                    <tr key={p.id}>
                      <td><div className="cell-main" style={{ minWidth: 160 }}><Thumb art={p.art} /><b>{p.name}</b></div></td>
                      <td className="hide-md muted">{p.sku}</td>
                      <td><StatusChip status={stockState(p)} label={p.stock ? `${p.stock} left` : 'Out of stock'} /></td>
                      <td className="r"><Button variant="outlined" size="sm" to={`/products/${p.id}`}>Restock</Button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <Empty icon="checkC" title="Stock levels look healthy">No active products are running low.</Empty>}
        </section>
      </div>
    </>
  );
}

export default Dashboard;
