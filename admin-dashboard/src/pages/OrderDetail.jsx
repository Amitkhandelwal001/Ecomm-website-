import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useStore } from '../lib/storeContext';
import { byId, customerOrders, customerSpent, itemCount } from '../lib/selectors';
import { ago, fmtDateTime, money, plural } from '../lib/format';
import { ST_NOTE } from '../data/seed';
import useForm from '../hooks/useForm';
import Icon from '../components/Icon';
import { Avatar, Button, Card, Empty, Field, PageHeader, Select, StatusChip, Thumb } from '../components/ui';

// Which statuses an order may move to next.
const NEXT = { pending: ['processing', 'cancelled'], processing: ['shipped', 'cancelled'], shipped: ['delivered'], delivered: [], cancelled: [] };
const EVENT = {
  placed: 'Order placed', paid: 'Payment confirmed', processing: 'Processing', shipped: 'Shipped',
  delivered: 'Delivered', cancelled: 'Cancelled', refunded: 'Refunded',
};

function StatusUpdater({ order }) {
  const { update, notify, confirm, user } = useStore();
  const options = NEXT[order.status];
  const [next, setNext] = useState(options[0]);

  if (!options.length) return <span className="t-small muted">{order.status === 'delivered' ? 'Order complete' : 'Order closed'}</span>;

  const apply = () => {
    update((s) => {
      const o = byId(s.db.orders, order.id);
      const log = (status, at = Date.now()) => o.timeline.push({ s: status, at, note: ST_NOTE[status], by: user.name });
      o.status = next;
      log(next);
      if (next !== 'cancelled') return;
      if (o.paymentStatus === 'paid') { o.paymentStatus = 'refunded'; log('refunded', Date.now() + 1000); }
      o.items.forEach((i) => { const p = byId(s.db.products, i.productId); if (p) p.stock += i.qty; });
    });
    notify(`${order.id} marked as ${next}`);
  };

  const submit = () => {
    if (next !== 'cancelled') return apply();
    confirm({
      title: `Cancel ${order.id}?`, ok: 'Cancel order', cancel: 'Keep order', danger: true, icon: 'x', onConfirm: apply,
      body: `Items return to stock${order.paymentStatus === 'paid' ? ' and the payment is marked as refunded' : ''}.`,
    });
  };

  return (
    <>
      <Select label="New status" width={200} value={next} onChange={setNext} options={options.map((s) => [s, `Mark as ${s}`])} />
      <Button onClick={submit}>Update status</Button>
    </>
  );
}

function Notes({ order }) {
  const { update, notify, user } = useStore();
  const form = useForm({ text: '' }, (v) => (v.text.trim() ? {} : { text: 'Write a note before adding it.' }));

  const add = (v) => {
    update((s) => { byId(s.db.orders, order.id).notes.push({ by: user.name, at: Date.now(), text: v.text.trim() }); });
    form.reset({ text: '' });
    notify('Note added');
  };

  return (
    <Card title="Internal notes" action={<span className="t-cap muted">Only visible to staff</span>}>
      <div className="card-b stack g16">
        {order.notes.map((n) => (
          <div className="row g12" style={{ alignItems: 'flex-start' }} key={n.at}>
            <Avatar name={n.by} size="sm" />
            <div className="stack g4"><span className="t-small"><b>{n.by}</b> <span className="muted">· {ago(n.at)}</span></span><p className="t-body2" style={{ whiteSpace: 'pre-wrap' }}>{n.text}</p></div>
          </div>
        ))}
        {!order.notes.length && <p className="t-small muted">No notes yet.</p>}
        <form className="stack g8" onSubmit={(e) => form.submit(e, add)} noValidate>
          <Field form={form} k="text" label="Add a note" area rows={3} placeholder="e.g. Customer asked for delivery after 5 pm" />
          <div className="row end"><Button type="submit" variant="outlined" size="sm">Add note</Button></div>
        </form>
      </div>
    </Card>
  );
}

function OrderDetail() {
  const { db, update, notify, user } = useStore();
  const { id } = useParams();
  const order = byId(db.orders, id);

  if (!order) return <Empty icon="alert" tone="error" title="Order not found" action={<Button to="/orders">Back to orders</Button>}>It may have been removed.</Empty>;

  const customer = byId(db.customers, order.customerId);
  const a = order.address;
  const timeline = [...order.timeline].reverse();

  const markPaid = () => {
    update((s) => {
      const o = byId(s.db.orders, id);
      o.paymentStatus = 'paid';
      o.timeline.push({ s: 'paid', at: Date.now(), note: 'Payment recorded manually', by: user.name });
    });
    notify('Payment recorded');
  };

  return (
    <>
      <PageHeader
        title={order.id} back={{ to: '/orders', label: 'Back to orders' }}
        chips={<><StatusChip status={order.status} /><StatusChip status={order.paymentStatus} label={order.paymentStatus === 'pending' ? 'Payment pending' : undefined} /></>}
        subtitle={`Placed ${fmtDateTime(order.createdAt)} · ${plural(itemCount(order), 'item')}`}
      >
        <StatusUpdater key={order.id + order.status} order={order} />
      </PageHeader>

      <div className="form-grid">
        <div className="stack g24">
          <Card title="Items" action={<span className="t-small muted">{order.shippingMethod === 'express' ? 'Express' : 'Standard'} shipping</span>}>
            {order.items.map((i) => {
              const p = byId(db.products, i.productId);
              return (
                <div className="list-row" key={i.productId}>
                  <Thumb art={p?.art} size="lg" />
                  <div className="stack f1"><b>{i.name}</b><span className="t-cap muted">{p ? p.sku : 'Deleted product'}</span></div>
                  <span className="num muted nowrap">{money(i.unitPrice)} × {i.qty}</span>
                  <b className="num nowrap" style={{ minWidth: 80, textAlign: 'right' }}>{money(i.unitPrice * i.qty)}</b>
                </div>
              );
            })}
            <div className="card-b" style={{ borderTop: '1px solid var(--divider)' }}>
              <div style={{ maxWidth: 320, marginLeft: 'auto' }}>
                <div className="sum"><span className="muted">Subtotal</span><span className="num">{money(order.subtotal)}</span></div>
                {order.discount > 0 && <div className="sum"><span className="muted">Discount</span><span className="num">−{money(order.discount)}</span></div>}
                <div className="sum"><span className="muted">Shipping</span><span className="num">{order.shipping ? money(order.shipping) : 'Free'}</span></div>
                <div className="sum total"><span>Total</span><span className="num">{money(order.total)}</span></div>
              </div>
            </div>
          </Card>

          <Card title="Status timeline">
            <div className="card-b">
              <ol className="tl">
                {timeline.map((e, i) => (
                  <li key={e.s + e.at} className={e.s === 'cancelled' ? 'cancel' : i === 0 ? 'cur done' : 'done'}>
                    <span className="td"><Icon name={e.s === 'cancelled' ? 'x' : 'check'} size={14} stroke={2.5} /></span>
                    <div className="stack">
                      <b className="t-body2">{EVENT[e.s]}</b>
                      <span className="t-small muted">{e.note}{e.by ? ` · by ${e.by}` : ''}</span>
                      <span className="t-cap muted">{fmtDateTime(e.at)}</span>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </Card>

          <Notes key={order.id} order={order} />
        </div>

        <aside className="stack g24">
          <Card title="Customer">
            <div className="card-b stack g12">
              <div className="row g12">
                <Avatar name={customer?.name || 'Guest'} />
                <div className="stack"><b>{customer?.name || 'Deleted customer'}</b>{customer && <span className="t-small muted">{plural(customerOrders(db, customer.id).length, 'order')} · {money(customerSpent(db, customer.id))} spent</span>}</div>
              </div>
              {customer && (
                <>
                  <dl className="kv"><dt>Email</dt><dd style={{ overflowWrap: 'anywhere' }}>{customer.email}</dd><dt>Phone</dt><dd>{customer.phone || '—'}</dd></dl>
                  <Button variant="outlined" size="sm" to={`/customers?customer=${customer.id}`}>View customer</Button>
                </>
              )}
            </div>
          </Card>
          <Card title="Shipping address">
            <div className="card-b t-body2" style={{ lineHeight: '22px' }}>
              {a.name}<br />{a.line1}<br />{a.city}, {a.region} {a.postal}<br />{a.country}
            </div>
          </Card>
          <Card title="Payment" action={<StatusChip status={order.paymentStatus} />}>
            <div className="card-b stack g12">
              <dl className="kv"><dt>Method</dt><dd>{order.paymentMethod === 'cod' ? 'Cash on delivery' : 'Card'}</dd><dt>Amount</dt><dd className="num">{money(order.total)}</dd></dl>
              {order.paymentStatus === 'pending' && order.status !== 'cancelled' && <Button variant="outlined" size="sm" onClick={markPaid}>Mark as paid</Button>}
            </div>
          </Card>
        </aside>
      </div>
    </>
  );
}

export default OrderDetail;
