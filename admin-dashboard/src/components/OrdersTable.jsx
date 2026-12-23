import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../lib/storeContext';
import { byId, itemCount } from '../lib/selectors';
import { ago, fmtDate, fmtDay, money, plural } from '../lib/format';
import { Avatar, SortTh, StatusChip } from './ui';

// Used on the overview (compact) and on the orders page (sortable).
function OrdersTable({ rows, compact, sort, onSort }) {
  const { db } = useStore();
  const navigate = useNavigate();
  const nameOf = (o) => byId(db.customers, o.customerId)?.name || 'Guest';

  return (
    <>
      <div className="tbl-wrap resp">
        <table className="tbl">
          <thead>
            <tr>
              <th>Order</th>
              <th>Customer</th>
              {compact ? <th className="hide-md">Date</th> : <SortTh label="Date" k="date" sort={sort} onSort={onSort} className="hide-md" />}
              {!compact && <th className="hide-md">Payment</th>}
              <th>Status</th>
              {compact ? <th className="r">Total</th> : <SortTh label="Total" k="total" sort={sort} onSort={onSort} className="r" />}
            </tr>
          </thead>
          <tbody>
            {rows.map((o) => (
              <tr key={o.id} className="click" onClick={() => navigate(`/orders/${o.id}`)}>
                <td className="nowrap"><Link to={`/orders/${o.id}`} style={{ color: 'inherit' }} onClick={(e) => e.stopPropagation()}><b>{o.id}</b></Link></td>
                <td><div className="row g8" style={{ minWidth: 150 }}><Avatar name={nameOf(o)} size="sm" /><span>{nameOf(o)}</span></div></td>
                <td className="hide-md muted nowrap">{compact ? ago(o.createdAt) : fmtDate(o.createdAt)}</td>
                {!compact && <td className="hide-md"><StatusChip status={o.paymentStatus} /></td>}
                <td><StatusChip status={o.status} /></td>
                <td className="r num nowrap"><b>{money(o.total)}</b></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mlist">
        {rows.map((o) => (
          <button key={o.id} type="button" className="mitem" onClick={() => navigate(`/orders/${o.id}`)}>
            <span className="stack f1 g4">
              <span className="row g8"><b>{o.id}</b><StatusChip status={o.status} /></span>
              <span className="t-cap muted">{nameOf(o)} · {fmtDay(o.createdAt)} · {plural(itemCount(o), 'item')}</span>
            </span>
            <b className="num">{money(o.total)}</b>
          </button>
        ))}
      </div>
    </>
  );
}

export default OrdersTable;
