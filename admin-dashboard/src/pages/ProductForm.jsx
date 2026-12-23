import { useEffect, useRef, useState } from 'react';
import { useBlocker, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../lib/storeContext';
import { LOW_STOCK, byId } from '../lib/selectors';
import { ago, plural } from '../lib/format';
import { ART_KINDS, TONES } from '../lib/art';
import useForm from '../hooks/useForm';
import ConfirmDialog from '../components/ConfirmDialog';
import Icon from '../components/Icon';
import ProductPreview from '../components/ProductPreview';
import { Art, Button, Card, Empty, Field, PageHeader, SelectField, StatusChip, Thumb, Toggle } from '../components/ui';

const FINISHES = [
  ['Graphite', '#2B2F36', '#2F4BD6'], ['Silver', '#C9CED6', '#0F766E'], ['Chalk', '#F5F5F2', '#C2410C'],
  ['Olive', '#3E4A3D', '#E0A458'], ['Teal', '#0F766E', '#E9E6E0'], ['Slate', '#5B6470', '#0F766E'],
];
const FIELD_NAMES = {
  name: 'Product name', sku: 'SKU', categoryId: 'Category', description: 'Description',
  price: 'Price', salePrice: 'Discount price', stock: 'Stock quantity',
};
const BLANK = {
  name: '', sku: '', categoryId: '', short: '', description: '', price: '', salePrice: '', stock: '',
  status: 'active', featured: false, art: { kind: 'speaker', tone: 'mist', c: '#2B2F36', k: '#2F4BD6' },
};
const isNumber = (s) => /^\d+(\.\d+)?$/.test(s);
const cents = (s) => Math.round(parseFloat(s) * 100) / 100;

const toForm = (p) => ({
  name: p.name, sku: p.sku, categoryId: p.categoryId, short: p.short || '', description: p.description || '',
  price: String(p.price), salePrice: p.salePrice == null ? '' : String(p.salePrice), stock: String(p.stock),
  status: p.status, featured: p.featured, art: p.art,
});

const makeValidate = (products, id) => (v) => {
  const e = {};
  const name = v.name.trim(), sku = v.sku.trim(), price = v.price.trim(), sale = v.salePrice.trim();
  if (!name) e.name = 'Product name is required.';
  else if (name.length < 3) e.name = 'Use at least 3 characters.';
  if (!sku) e.sku = 'SKU is required.';
  else if (!/^[A-Z0-9-]{4,20}$/.test(sku)) e.sku = 'Use 4–20 uppercase letters, numbers or hyphens.';
  else if (products.some((p) => p.sku === sku && p.id !== id)) e.sku = 'Another product already uses this SKU.';
  if (!v.categoryId) e.categoryId = 'Choose a category.';
  if (v.description.trim().length < 20) e.description = 'Write at least 20 characters so customers know what they are buying.';
  if (!price) e.price = 'Price is required.';
  else if (!isNumber(price) || !(+price > 0)) e.price = 'Enter a price greater than 0.';
  else if (+price > 100000) e.price = 'Price looks too high.';
  if (sale) {
    if (!isNumber(sale) || !(+sale > 0)) e.salePrice = 'Enter a valid discount price or leave it empty.';
    else if (+price > 0 && +sale >= +price) e.salePrice = 'Discount price must be lower than the regular price.';
  }
  if (!v.stock.trim()) e.stock = 'Stock quantity is required.';
  else if (!/^\d+$/.test(v.stock.trim())) e.stock = 'Use a whole number, 0 or more.';
  return e;
};

function Editor({ product }) {
  const { db, update, notify, confirm } = useStore();
  const navigate = useNavigate();
  const id = product?.id;
  const form = useForm(product ? toForm(product) : BLANK, makeValidate(db.products, id));
  const [busy, setBusy] = useState(false);
  const leaving = useRef(false);
  const v = form.values;
  const errorKeys = Object.keys(form.errors);

  // Ask before leaving with unsaved edits, inside the app or by closing the tab.
  const blocker = useBlocker(() => form.dirty && !leaving.current);
  useEffect(() => {
    if (!form.dirty) return;
    const warn = (e) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [form.dirty]);

  const finish = (message) => {
    leaving.current = true;
    notify(message);
    navigate('/products');
  };

  const save = (values) => {
    setBusy(true);
    setTimeout(() => {
      const data = {
        name: values.name.trim(), sku: values.sku.trim(), categoryId: values.categoryId,
        short: values.short.trim(), description: values.description.trim(), price: cents(values.price),
        salePrice: values.salePrice.trim() ? cents(values.salePrice) : null, stock: parseInt(values.stock, 10),
        status: values.status, featured: values.featured, art: values.art, updatedAt: Date.now(),
      };
      update((s) => {
        if (id) Object.assign(byId(s.db.products, id), data);
        else s.db.products.unshift({ id: `P${s.db.seq.product++}`, ...data, rating: 0, reviews: 0, createdAt: Date.now(), specs: [] });
      });
      finish(id ? 'Product updated' : 'Product created');
    }, 700);
  };

  const remove = () => confirm({
    title: 'Delete product?',
    body: <><b>{product.name}</b> will be removed from the catalog. Past orders keep their line items. This can’t be undone.</>,
    ok: 'Delete product',
    danger: true,
    onConfirm: () => {
      update((s) => { s.db.products = s.db.products.filter((p) => p.id !== id); });
      finish('Product deleted');
    },
  });

  const generateSku = () => {
    const words = (v.name || 'item').toUpperCase().replace(/[^A-Z0-9 ]/g, '').split(' ').filter(Boolean);
    const prefix = (v.categoryId || 'gen').slice(0, 3).toUpperCase();
    form.set('sku', `${prefix}-${(words[0] || 'ITEM').slice(0, 4)}-${(words[1] || 'STD').slice(0, 3)}`);
  };

  const setArt = (patch) => form.set('art', { ...v.art, ...patch });
  const price = parseFloat(v.price) || 0;
  const sale = parseFloat(v.salePrice);
  const preview = {
    name: v.name || 'Product name', price, salePrice: sale > 0 && sale < price ? sale : null,
    art: v.art, stock: parseInt(v.stock, 10) || 0, rating: product?.rating || 0, reviews: product?.reviews || 0,
  };

  return (
    <>
      <PageHeader
        title={product ? product.name : 'Add product'}
        subtitle={product ? `${product.id} · Last updated ${ago(product.updatedAt)}` : 'New products are visible to customers when status is Active.'}
        back={{ to: '/products', label: 'Back to products' }}
      />

      {errorKeys.length > 0 && (
        <div className="alert error" role="alert">
          <Icon name="alertC" />
          <div><b>Fix {plural(errorKeys.length, 'field')} before saving</b><div className="t-small muted">{errorKeys.map((k) => FIELD_NAMES[k]).join(', ')}</div></div>
        </div>
      )}

      <form className="form-grid" onSubmit={(e) => form.submit(e, save)} noValidate>
        <div className="stack g24">
          <Card title="Basic information">
            <div className="card-b fgrid">
              <Field form={form} k="name" label="Product name" required max={80} placeholder="e.g. Aura ANC Headphones" className="full" />
              <Field form={form} k="sku" label="SKU" required placeholder="AUD-AURA-BLK" help="Uppercase letters, numbers and hyphens." suffix={<Button variant="text" size="sm" onClick={generateSku}>Generate</Button>} />
              <SelectField form={form} k="categoryId" label="Category" required placeholder="Select a category" options={db.categories.map((c) => [c.id, c.name + (c.status === 'hidden' ? ' (hidden)' : '')])} />
              <Field form={form} k="short" label="Short description" max={120} placeholder="One line shown on product cards" className="full" />
              <Field form={form} k="description" label="Description" required area rows={5} max={600} placeholder="What it is, who it is for, and what makes it good." className="full" />
            </div>
          </Card>

          <Card title="Pricing and inventory">
            <div className="card-b fgrid">
              <Field form={form} k="price" label="Price" required inputMode="decimal" placeholder="0.00" prefix="$" />
              <Field form={form} k="salePrice" label="Discount price" inputMode="decimal" placeholder="Optional" prefix="$" help="Shown with the regular price struck through." />
              <Field form={form} k="stock" label="Stock quantity" required inputMode="numeric" placeholder="0" help={`Products with ${LOW_STOCK} or fewer units trigger a low-stock alert.`} />
            </div>
          </Card>

          <Card title="Product image">
            <div className="card-b stack g16">
              <div className="drop">
                <Thumb art={v.art} size="xl" />
                <div className="stack g4"><b className="t-body2">Choose artwork</b><span className="t-small muted">Pick an illustration, background and finish. Photo upload needs a server, so it isn’t available yet.</span></div>
              </div>
              <div className="stack g8">
                <span className="lbl">Illustration</span>
                <div className="art-pick" role="group" aria-label="Illustration">
                  {ART_KINDS.map((kind) => (
                    <button key={kind} type="button" aria-label={kind} aria-pressed={v.art.kind === kind} onClick={() => setArt({ kind })}><Art art={{ ...v.art, kind }} /></button>
                  ))}
                </div>
              </div>
              <div className="row g32 wrap">
                <div className="stack g8">
                  <span className="lbl">Background</span>
                  <div className="tones" role="group" aria-label="Background">
                    {TONES.map((tone) => <button key={tone} type="button" aria-label={tone} aria-pressed={v.art.tone === tone} style={{ background: `var(--tone-${tone})` }} onClick={() => setArt({ tone })} />)}
                  </div>
                </div>
                <div className="stack g8">
                  <span className="lbl">Finish</span>
                  <div className="tones" role="group" aria-label="Finish">
                    {FINISHES.map(([name, c, k]) => <button key={name} type="button" aria-label={name} aria-pressed={v.art.c === c} style={{ background: c }} onClick={() => setArt({ c, k })} />)}
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <aside className="stack g24">
          <Card title="Status">
            <div className="card-b stack g16">
              <SelectField form={form} k="status" label="Product status" options={[['active', 'Active · visible to customers'], ['draft', 'Draft · hidden'], ['archived', 'Archived · hidden']]} />
              <Toggle kind="sw" checked={v.featured} onChange={(x) => form.set('featured', x)}>Featured product</Toggle>
            </div>
          </Card>
          <Card title="Storefront preview" action={v.status === 'active' ? <StatusChip status="active" label="Visible" /> : <StatusChip status="hidden" />}>
            <div className="card-b"><ProductPreview product={preview} categoryName={byId(db.categories, v.categoryId)?.name} /></div>
          </Card>
          {product && (
            <Card>
              <div className="card-b stack g12">
                <b className="t-body2">Danger zone</b>
                <p className="t-small muted">Deleting removes the product for good. Archive it instead to keep its history.</p>
                <Button variant="outlined" color="error" icon="trash" onClick={remove}>Delete product</Button>
              </div>
            </Card>
          )}
        </aside>

        <div className="sticky-bar" style={{ gridColumn: '1/-1' }}>
          <span className="t-small muted hide-sm">{form.dirty ? 'Unsaved changes' : product ? 'All changes saved' : 'Nothing entered yet'}</span>
          <div className="row g8">
            <Button variant="outlined" to="/products">Cancel</Button>
            <Button type="submit" busy={busy} busyLabel="Saving…">{product ? 'Save changes' : 'Create product'}</Button>
          </div>
        </div>
      </form>

      {blocker.state === 'blocked' && (
        <ConfirmDialog
          title="Discard unsaved changes?"
          body="You have edits to this product that haven’t been saved. If you leave now they’ll be lost."
          tone="warning" icon="alert" danger ok="Discard changes" cancel="Keep editing"
          onConfirm={() => blocker.proceed()} onCancel={() => blocker.reset()}
        />
      )}
    </>
  );
}

function ProductForm() {
  const { db } = useStore();
  const { id } = useParams();
  if (!id) return <Editor />;
  const product = byId(db.products, id);
  if (!product) {
    return <Empty icon="alert" tone="error" title="Product not found" action={<Button to="/products">Back to products</Button>}>It may have been deleted.</Empty>;
  }
  return <Editor key={id} product={product} />;
}

export default ProductForm;
