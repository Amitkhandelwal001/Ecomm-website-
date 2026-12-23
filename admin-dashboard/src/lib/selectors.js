// Read-only questions we ask the store data.
import { DAY, money } from './format';

export const LOW_STOCK = 10;

export const priceOf = (p) => p.salePrice ?? p.price;
export const stockState = (p) => (p.stock <= 0 ? 'out' : p.stock <= LOW_STOCK ? 'low' : 'in');
export const byId = (rows, id) => rows.find((r) => r.id === id);
export const itemCount = (o) => o.items.reduce((s, i) => s + i.qty, 0);

const live = (o) => o.status !== 'cancelled';
const revenue = (orders) => orders.filter(live).reduce((s, o) => s + o.total, 0);

export const customerOrders = (db, id) => db.orders.filter((o) => o.customerId === id);
export const customerSpent = (db, id) => revenue(customerOrders(db, id));
export const isLowStock = (p) => p.status === 'active' && p.stock <= LOW_STOCK;

// Running total of revenue per day, used by the chart.
const cumulative = (orders, base, days) => {
  const out = new Array(days + 1).fill(0);
  orders.filter(live).forEach((o) => {
    const i = Math.min(days, Math.max(0, Math.floor((o.createdAt - base) / DAY) + 1));
    out[i] += o.total;
  });
  for (let i = 1; i < out.length; i++) out[i] += out[i - 1];
  return out;
};

export function overview(db, days) {
  const from = Date.now() - days * DAY;
  const prevFrom = from - days * DAY;
  const cur = db.orders.filter((o) => o.createdAt >= from);
  const prev = db.orders.filter((o) => o.createdAt >= prevFrom && o.createdAt < from);
  const active = db.products.filter((p) => p.status === 'active');

  const top = db.products
    .map((product) => {
      const lines = cur.filter(live).flatMap((o) => o.items).filter((i) => i.productId === product.id);
      return {
        product,
        units: lines.reduce((s, i) => s + i.qty, 0),
        revenue: lines.reduce((s, i) => s + i.qty * i.unitPrice, 0),
      };
    })
    .filter((x) => x.units)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  return {
    from,
    revenue: revenue(cur),
    prevRevenue: revenue(prev),
    orders: cur.length,
    prevOrders: prev.length,
    newCustomers: db.customers.filter((c) => c.joinedAt >= from).length,
    activeProducts: active.length,
    newProducts: active.filter((p) => p.createdAt >= from).length,
    curSeries: cumulative(cur, from, days),
    prevSeries: cumulative(prev, prevFrom, days),
    byStatus: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'].map((s) => [
      s, cur.filter((o) => o.status === s).length,
    ]),
    top,
  };
}

export function notifications(db, prefs) {
  const list = [];
  if (prefs.orders) {
    db.orders
      .filter((o) => o.paymentStatus === 'pending' && live(o))
      .forEach((o) => list.push({
        id: 'p' + o.id, icon: 'card', title: `${o.id} awaiting payment`,
        sub: `${o.paymentMethod === 'cod' ? 'Cash on delivery' : 'Card'} · ${money(o.total)}`, at: o.createdAt, to: `/orders/${o.id}`,
      }));
  }
  if (prefs.stock) {
    db.products.filter(isLowStock).forEach((p) => list.push({
      id: 's' + p.id + p.stock, icon: 'alert',
      title: `${p.stock ? 'Low stock' : 'Out of stock'}: ${p.name}`,
      sub: p.stock ? `${p.stock} units left` : 'Restock to resume sales',
      at: p.updatedAt, to: `/products/${p.id}`,
    }));
  }
  return list.sort((a, b) => b.at - a.at);
}
