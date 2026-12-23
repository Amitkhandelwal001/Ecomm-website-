import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useStore } from '../lib/storeContext';
import { byId, customerOrders, customerSpent } from '../lib/selectors';
import { EMAIL, fmtDate, money, plural, sortBy } from '../lib/format';
import useForm from '../hooks/useForm';
import usePaging from '../hooks/usePaging';
import Overlay from '../components/Overlay';
import { Avatar, Button, Empty, Field, IconButton, PageHeader, Pager, SearchBox, Select, SortTh, StatusChip } from '../components/ui';

const STATUSES = [['active', 'Active'], ['inactive', 'Inactive'], ['suspended', 'Suspended']];
const place = (c) => [c.address.city, c.address.country].filter(Boolean).join(', ') || '—';

function CustomerDialog({ customer, onClose }) {
  const { db, update, notify } = useStore();
  const form = useForm({
    name: customer?.name || '', email: customer?.email || '', phone: customer?.phone || '',
    line1: customer?.address.line1 || '', city: customer?.address.city || '', country: customer?.address.country || '',
  }, (v) => {
    const e = {};
    const email = v.email.trim().toLowerCase();
    if (!v.name.trim()) e.name = 'Name is required.';
    if (!EMAIL.test(email)) e.email = 'Enter a valid email address.';
    else if (db.customers.some((c) => c.id !== customer?.id && c.email.toLowerCase() === email)) e.email = 'Another customer already uses this email.';
    if (!/^[+\d][\d\s()-]{6,}$/.test(v.phone.trim())) e.phone = 'Enter a valid phone number.';
    return e;
  });

  const save = (v) => {
    const contact = { name: v.name.trim(), email: v.email.trim(), phone: v.phone.trim() };
    const address = { line1: v.line1.trim(), city: v.city.trim(), country: v.country.trim() };
    update((s) => {
      if (customer) {
        const c = byId(s.db.customers, customer.id);
        Object.assign(c, contact);
        Object.assign(c.address, address);
      } else {
        const id = `C${String(s.db.seq.customer++).padStart(3, '0')}`;
        s.db.customers.push({ id, ...contact, address: { line2: '', region: '', postal: '', ...address }, status: 'active', joinedAt: Date.now() });
      }
    });
    notify(customer ? 'Customer updated' : 'Customer added');
    onClose();
  };

  return (
    <Overlay className="dialog wide" labelledBy="cus-title" onClose={onClose}>
      <form onSubmit={(e) => form.submit(e, save)} noValidate>
        <div className="dialog-h">
          <h2 className="t-h5 f1" id="cus-title">{customer ? 'Edit customer' : 'Add customer'}</h2>
          <IconButton icon="x" label="Close" tip={false} onClick={onClose} />
        </div>
        <div className="dialog-b fgrid" style={{ color: 'inherit' }}>
          <Field form={form} k="name" label="Full name" required className="full" data-autofocus />
          <Field form={form} k="email" label="Email" type="email" required />
          <Field form={form} k="phone" label="Phone" type="tel" required />
          <Field form={form} k="line1" label="Street address" className="full" />
          <Field form={form} k="city" label="City" />
          <Field form={form} k="country" label="Country" />
        </div>
        <div className="dialog-f">
          <Button variant="outlined" onClick={onClose}>Cancel</Button>
          <Button type="submit">{customer ? 'Save changes' : 'Add customer'}</Button>
        </div>
      </form>
    </Overlay>
  );
}

function CustomerDrawer({ customer: c, onClose, onEdit, onDelete }) {
  const { db, update, notify } = useStore();
  const [status, setStatus] = useState(c.status);
  const orders = customerOrders(db, c.id).sort((a, b) => b.createdAt - a.createdAt);
  const paidOrders = orders.filter((o) => o.status !== 'cancelled').length;
  const spent = customerSpent(db, c.id);
  const address = [c.address.line1, c.address.city, c.address.country].filter(Boolean).join(', ');

  const saveStatus = () => {
    update((s) => { byId(s.db.customers, c.id).status = status; });
    notify('Customer status updated');
  };

  return (
    <Overlay className="drawer right" labelledBy="cd-title" onClose={onClose}>
      <div className="drawer-h"><h2 className="t-h6" id="cd-title">Customer details</h2><IconButton icon="x" label="Close" tip={false} onClick={onClose} /></div>
      <div className="card-b stack g24">
        <div className="row g16">
          <Avatar name={c.name} size="lg" />
          <div className="stack g4" style={{ alignItems: 'flex-start' }}><b className="t-h5">{c.name}</b><span className="t-small muted">Customer since {fmtDate(c.joinedAt)}</span><StatusChip status={c.status} /></div>
        </div>
        <div className="kpis" style={{ gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 8 }}>
          {[['Orders', orders.length], ['Spent', money(spent)], ['Avg. order', paidOrders ? money(spent / paidOrders) : '—']].map(([l, v]) => (
            <div className="card" style={{ padding: 12 }} key={l}><div className="t-cap muted">{l}</div><b className="num t-h6">{v}</b></div>
          ))}
        </div>
        <div className="stack g8">
          <h3 className="t-sub">Contact</h3>
          <dl className="kv"><dt>Email</dt><dd style={{ overflowWrap: 'anywhere' }}>{c.email}</dd><dt>Phone</dt><dd>{c.phone}</dd><dt>Address</dt><dd>{address || '—'}</dd></dl>
        </div>
        <div className="stack g8">
          <h3 className="t-sub">Recent orders</h3>
          {orders.length ? (
            <div className="card">
              {orders.slice(0, 5).map((o) => (
                <Link key={o.id} className="mitem" to={`/orders/${o.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                  <span className="stack f1"><b className="t-body2">{o.id}</b><span className="t-cap muted">{fmtDate(o.createdAt)}</span></span>
                  <StatusChip status={o.status} /><b className="num t-body2">{money(o.total)}</b>
                </Link>
              ))}
            </div>
          ) : <p className="t-small muted">No orders yet.</p>}
        </div>
        <div className="stack g8">
          <h3 className="t-sub">Account status</h3>
          <div className="row g8"><Select label="Account status" width={180} value={status} onChange={setStatus} options={STATUSES} /><Button variant="outlined" disabled={status === c.status} onClick={saveStatus}>Save</Button></div>
        </div>
        <div className="row g8"><Button variant="outlined" icon="edit" onClick={onEdit}>Edit</Button><Button variant="outlined" color="error" icon="trash" onClick={onDelete}>Delete</Button></div>
      </div>
    </Overlay>
  );
}

function Customers() {
  const { db, update, notify, confirm } = useStore();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState({ k: 'spent', d: 'desc' });
  const [editing, setEditing] = useState(null); // null, 'new' or a customer

  const open = byId(db.customers, params.get('customer'));
  const show = (id) => setParams(id ? { customer: id } : {});

  const q = query.trim().toLowerCase();
  const filtered = db.customers.filter((c) => (status === 'all' || c.status === status) && `${c.name} ${c.email} ${c.address.city}`.toLowerCase().includes(q));
  const { rows, pager, setPage } = usePaging(sortBy(filtered, sort, (c) => ({
    name: c.name, orders: customerOrders(db, c.id).length, spent: customerSpent(db, c.id), joined: c.joinedAt,
  })));

  const remove = (c) => {
    show(null);
    confirm({
      title: 'Delete customer?', body: <><b>{c.name}</b> will be removed. Their past orders are kept. This can’t be undone.</>, ok: 'Delete customer', danger: true,
      onConfirm: () => {
        update((s) => { s.db.customers = s.db.customers.filter((x) => x.id !== c.id); });
        notify('Customer deleted');
      },
    });
  };

  const sortProps = { sort, onSort: setSort };

  return (
    <>
      <PageHeader title="Customers" subtitle={`${plural(db.customers.length, 'customer')} · ${db.customers.filter((c) => c.status === 'active').length} active`}>
        <Button icon="plus" onClick={() => setEditing('new')}>Add customer</Button>
      </PageHeader>
      <section className="card" aria-label="Customers">
        <div className="toolbar">
          <SearchBox value={query} onChange={(v) => { setQuery(v); setPage(1); }} placeholder="Search name, email or city" />
          <Select label="Status" width={170} value={status} onChange={(v) => { setStatus(v); setPage(1); }} options={[['all', 'All statuses'], ...STATUSES]} />
        </div>
        {rows.length ? (
          <>
            <div className="tbl-wrap resp">
              <table className="tbl">
                <thead>
                  <tr>
                    <SortTh label="Customer" k="name" {...sortProps} />
                    <th className="hide-md">Location</th>
                    <SortTh label="Orders" k="orders" className="r" {...sortProps} />
                    <SortTh label="Total spent" k="spent" className="r" {...sortProps} />
                    <th>Status</th>
                    <SortTh label="Joined" k="joined" className="hide-md" {...sortProps} />
                  </tr>
                </thead>
                <tbody>
                  {rows.map((c) => (
                    <tr key={c.id} className="click" onClick={() => show(c.id)}>
                      <td><div className="cell-main"><Avatar name={c.name} /><div><button type="button" className="sortb" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{c.name}</button><span className="t-cap muted" style={{ display: 'block' }}>{c.email}</span></div></div></td>
                      <td className="hide-md">{place(c)}</td>
                      <td className="r num">{customerOrders(db, c.id).length}</td>
                      <td className="r num nowrap"><b>{money(customerSpent(db, c.id))}</b></td>
                      <td><StatusChip status={c.status} /></td>
                      <td className="hide-md muted nowrap t-small">{fmtDate(c.joinedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mlist">
              {rows.map((c) => (
                <button key={c.id} type="button" className="mitem" onClick={() => show(c.id)}>
                  <Avatar name={c.name} />
                  <span className="stack f1 g4"><b>{c.name}</b><span className="t-cap muted">{plural(customerOrders(db, c.id).length, 'order')} · {c.address.city || '—'}</span></span>
                  <span className="stack g4" style={{ alignItems: 'flex-end' }}><b className="num">{money(customerSpent(db, c.id))}</b><StatusChip status={c.status} /></span>
                </button>
              ))}
            </div>
            <Pager {...pager} />
          </>
        ) : (
          <Empty icon="users" title="No customers found" action={<Button variant="outlined" onClick={() => { setQuery(''); setStatus('all'); }}>Clear filters</Button>}>Try a different search or status.</Empty>
        )}
      </section>

      {open && <CustomerDrawer key={open.id} customer={open} onClose={() => show(null)} onEdit={() => { show(null); setEditing(open); }} onDelete={() => remove(open)} />}
      {editing && <CustomerDialog customer={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
    </>
  );
}

export default Customers;
