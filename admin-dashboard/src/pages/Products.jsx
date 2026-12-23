import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useStore } from '../lib/storeContext';
import { LOW_STOCK, byId, isLowStock, priceOf } from '../lib/selectors';
import { fmtDay, money, plural, sortBy } from '../lib/format';
import usePaging from '../hooks/usePaging';
import Icon from '../components/Icon';
import Menu from '../components/Menu';
import { Button, Empty, IconButton, PageHeader, Pager, SearchBox, Select, SortTh, StatusChip, Thumb } from '../components/ui';

function Products() {
  const { db, update, notify, confirm } = useStore();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || 'all';
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState({ k: 'updated', d: 'desc' });
  const [selected, setSelected] = useState([]);

  const q = query.trim().toLowerCase();
  const filtered = db.products.filter((p) =>
    (category === 'all' || p.categoryId === category)
    && (status === 'all' || p.status === status)
    && `${p.name} ${p.sku}`.toLowerCase().includes(q));
  const sorted = sortBy(filtered, sort, (p) => ({ name: p.name, price: priceOf(p), stock: p.stock, updated: p.updatedAt }));
  const { rows, pager, setPage } = usePaging(sorted);

  const setCategory = (v) => setParams(v === 'all' ? {} : { category: v }, { replace: true });
  const clearFilters = () => { setQuery(''); setStatus('all'); setCategory('all'); };

  const pageIds = rows.map((p) => p.id);
  const allSelected = pageIds.length > 0 && pageIds.every((id) => selected.includes(id));
  const someSelected = pageIds.some((id) => selected.includes(id));
  const toggleOne = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const toggleAll = () => setSelected((s) => (allSelected
    ? s.filter((id) => !pageIds.includes(id))
    : [...new Set([...s, ...pageIds])]));

  const bulkStatus = (next) => {
    update((s) => s.db.products.forEach((p) => {
      if (selected.includes(p.id)) { p.status = next; p.updatedAt = Date.now(); }
    }));
    notify(`${plural(selected.length, 'product')} updated`);
    setSelected([]);
  };

  const remove = (ids, name) => confirm({
    title: ids.length === 1 ? 'Delete product?' : `Delete ${plural(ids.length, 'product')}?`,
    body: <>{name ? <b>{name}</b> : 'The selected products'} will be removed from the catalog. Past orders keep their line items. This can’t be undone.</>,
    ok: 'Delete',
    danger: true,
    onConfirm: () => {
      update((s) => { s.db.products = s.db.products.filter((p) => !ids.includes(p.id)); });
      setSelected((s) => s.filter((id) => !ids.includes(id)));
      notify(`${plural(ids.length, 'product')} deleted`);
    },
  });

  const duplicate = (p) => {
    const id = `P${db.seq.product}`;
    const taken = new Set(db.products.map((x) => x.sku));
    let n = 2;
    let sku = '';
    do { sku = `${p.sku.slice(0, 16)}-C${n++}`; } while (taken.has(sku));
    update((s) => {
      const now = Date.now();
      s.db.seq.product++;
      s.db.products.unshift({ ...p, id, sku, name: `${p.name} (copy)`, status: 'draft', createdAt: now, updatedAt: now, rating: 0, reviews: 0 });
    });
    notify('Duplicated as draft');
    navigate(`/products/${id}`);
  };

  const sortProps = { sort, onSort: setSort };

  return (
    <>
      <PageHeader
        title="Products"
        subtitle={`${plural(db.products.length, 'product')} · ${db.products.filter((p) => p.status === 'active').length} active · ${db.products.filter(isLowStock).length} low stock`}
      >
        <Button icon="plus" to="/products/new">Add product</Button>
      </PageHeader>

      <section className="card" aria-label="Product list">
        <div className="toolbar">
          <SearchBox value={query} onChange={(v) => { setQuery(v); setPage(1); }} placeholder="Search by name or SKU" />
          <Select label="Category" width={190} value={category} onChange={(v) => { setCategory(v); setPage(1); }} options={[['all', 'All categories'], ...db.categories.map((c) => [c.id, c.name])]} />
          <Select label="Status" width={160} value={status} onChange={(v) => { setStatus(v); setPage(1); }} options={[['all', 'All statuses'], ['active', 'Active'], ['draft', 'Draft'], ['archived', 'Archived']]} />
        </div>

        {selected.length > 0 && (
          <div className="bulk" role="region" aria-label="Bulk actions">
            <span>{selected.length} selected</span>
            <Button variant="text" size="sm" onClick={() => bulkStatus('active')}>Set active</Button>
            <Button variant="text" size="sm" onClick={() => bulkStatus('draft')}>Move to draft</Button>
            <Button variant="text" size="sm" color="error" icon="trash" onClick={() => remove(selected)}>Delete</Button>
            <span className="f1" />
            <Button variant="text" size="sm" onClick={() => setSelected([])}>Clear selection</Button>
          </div>
        )}

        {!db.products.length ? (
          <Empty title="No products yet" action={<Button icon="plus" to="/products/new">Add product</Button>}>Add your first product to start selling.</Empty>
        ) : !rows.length ? (
          <Empty icon="search" title="No products match your filters" action={<Button variant="outlined" onClick={clearFilters}>Clear filters</Button>}>
            {query ? `Nothing matches “${query}”. Check the spelling or try a SKU.` : 'Try a different category or status.'}
          </Empty>
        ) : (
          <>
            <div className="tbl-wrap resp">
              <table className="tbl">
                <thead>
                  <tr>
                    <th className="w1">
                      <label className="check">
                        <input type="checkbox" aria-label="Select all on this page" checked={allSelected} onChange={toggleAll} ref={(el) => { if (el) el.indeterminate = someSelected && !allSelected; }} />
                      </label>
                    </th>
                    <SortTh label="Product" k="name" {...sortProps} />
                    <th className="hide-md">SKU</th>
                    <th className="hide-md">Category</th>
                    <SortTh label="Price" k="price" className="r" {...sortProps} />
                    <SortTh label="Stock" k="stock" className="r" {...sortProps} />
                    <th>Status</th>
                    <SortTh label="Updated" k="updated" className="hide-md" {...sortProps} />
                    <th className="w1"><span className="sr">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((p) => (
                    <tr key={p.id} className={selected.includes(p.id) ? 'sel' : ''}>
                      <td><label className="check"><input type="checkbox" aria-label={`Select ${p.name}`} checked={selected.includes(p.id)} onChange={() => toggleOne(p.id)} /></label></td>
                      <td>
                        <div className="cell-main">
                          <Thumb art={p.art} />
                          <div>
                            <Link to={`/products/${p.id}`} style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{p.name}</Link>
                            <span className="t-cap muted" style={{ display: 'block' }}>{p.id}{p.featured ? ' · Featured' : ''}</span>
                          </div>
                        </div>
                      </td>
                      <td className="hide-md muted nowrap">{p.sku}</td>
                      <td className="hide-md">{byId(db.categories, p.categoryId)?.name || 'Uncategorized'}</td>
                      <td className="r num nowrap">{p.salePrice ? <><b>{money(p.salePrice)}</b> <s className="muted t-small">{money(p.price)}</s></> : money(p.price)}</td>
                      <td className="r num nowrap" style={p.stock <= LOW_STOCK ? { color: `var(--${p.stock ? 'warning' : 'error'}-main)`, fontWeight: 600 } : undefined}>{p.stock}</td>
                      <td><StatusChip status={p.status} /></td>
                      <td className="hide-md muted nowrap t-small">{fmtDay(p.updatedAt)}</td>
                      <td>
                        <Menu trigger={(props) => <IconButton icon="more" label={`Actions for ${p.name}`} tip={false} className="sm" {...props} />}>
                          {(close) => (
                            <>
                              <button type="button" className="mi" role="menuitem" onClick={() => { close(); navigate(`/products/${p.id}`); }}><Icon name="edit" size={18} />Edit</button>
                              <button type="button" className="mi" role="menuitem" onClick={() => { close(); duplicate(p); }}><Icon name="copy" size={18} />Duplicate</button>
                              <hr />
                              <button type="button" className="mi danger" role="menuitem" onClick={() => { close(); remove([p.id], p.name); }}><Icon name="trash" size={18} />Delete</button>
                            </>
                          )}
                        </Menu>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mlist">
              {rows.map((p) => (
                <button key={p.id} type="button" className="mitem" onClick={() => navigate(`/products/${p.id}`)}>
                  <Thumb art={p.art} size="lg" />
                  <span className="stack f1 g4">
                    <b className="t-body2" style={{ fontWeight: 600 }}>{p.name}</b>
                    <span className="t-cap muted">{p.sku} · {p.stock} in stock</span>
                    <span className="row"><StatusChip status={p.status} /></span>
                  </span>
                  <b className="num">{money(priceOf(p))}</b>
                </button>
              ))}
            </div>
            <Pager {...pager} />
          </>
        )}
      </section>
    </>
  );
}

export default Products;
