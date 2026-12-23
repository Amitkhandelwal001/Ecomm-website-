import { useState } from 'react';
import { useStore } from '../lib/storeContext';
import { byId } from '../lib/selectors';
import { plural, sortBy } from '../lib/format';
import usePaging from '../hooks/usePaging';
import OrdersTable from '../components/OrdersTable';
import { Button, Empty, PageHeader, Pager, SearchBox, Select, Tabs } from '../components/ui';

const TABS = [['all', 'All'], ['pending', 'Pending'], ['processing', 'Processing'], ['shipped', 'Shipped'], ['delivered', 'Delivered'], ['cancelled', 'Cancelled']];

function Orders() {
  const { db } = useStore();
  const [tab, setTab] = useState('all');
  const [payment, setPayment] = useState('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState({ k: 'date', d: 'desc' });

  const count = (s) => (s === 'all' ? db.orders.length : db.orders.filter((o) => o.status === s).length);
  const q = query.trim().toLowerCase();
  const filtered = db.orders.filter((o) => {
    const c = byId(db.customers, o.customerId);
    return (tab === 'all' || o.status === tab)
      && (payment === 'all' || o.paymentStatus === payment)
      && `${o.id} ${c?.name || ''} ${c?.email || ''}`.toLowerCase().includes(q);
  });
  const { rows, pager, setPage } = usePaging(sortBy(filtered, sort, (o) => ({ date: o.createdAt, total: o.total })));
  const filtering = q || payment !== 'all' || tab !== 'all';

  return (
    <>
      <PageHeader title="Orders" subtitle={`${plural(db.orders.length, 'order')} · ${count('pending') + count('processing')} need fulfilment`} />
      <section className="card" aria-label="Orders">
        <Tabs label="Filter by status" value={tab} onChange={(v) => { setTab(v); setPage(1); }} items={TABS.map(([v, l]) => [v, l, count(v)])} />
        <div className="toolbar">
          <SearchBox value={query} onChange={(v) => { setQuery(v); setPage(1); }} placeholder="Search order ID, customer or email" />
          <Select label="Payment status" width={170} value={payment} onChange={(v) => { setPayment(v); setPage(1); }} options={[['all', 'All payments'], ['paid', 'Paid'], ['pending', 'Pending'], ['refunded', 'Refunded']]} />
        </div>
        {rows.length ? (
          <><OrdersTable rows={rows} sort={sort} onSort={setSort} /><Pager {...pager} /></>
        ) : (
          <Empty
            icon="receipt" title={q ? 'No orders match your search' : 'No orders here yet'}
            action={filtering && <Button variant="outlined" onClick={() => { setQuery(''); setPayment('all'); setTab('all'); }}>Clear filters</Button>}
          >
            {q ? `Nothing matches “${query}”.` : 'Orders with this status will appear here.'}
          </Empty>
        )}
      </section>
    </>
  );
}

export default Orders;
