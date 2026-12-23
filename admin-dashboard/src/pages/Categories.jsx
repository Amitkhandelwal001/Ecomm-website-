import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../lib/storeContext';
import { byId } from '../lib/selectors';
import { fmtDate, plural, slugify } from '../lib/format';
import { ART_KINDS, G } from '../lib/art';
import useForm from '../hooks/useForm';
import Overlay from '../components/Overlay';
import { Art, Button, Card, Empty, Field, IconButton, PageHeader, StatusChip, Thumb, Toggle } from '../components/ui';

const TONE_FOR = { headphones: 'sand', keyboard: 'mist', lamp: 'sage', charger: 'ice', backpack: 'blush' };

function CategoryDialog({ category, onClose }) {
  const { db, update, notify } = useStore();
  const [autoSlug, setAutoSlug] = useState(!category);
  const id = category?.id;

  const form = useForm(category
    ? { name: category.name, slug: category.slug, description: category.description, visible: category.status !== 'hidden', kind: category.art.kind }
    : { name: '', slug: '', description: '', visible: true, kind: 'speaker' },
  (v) => {
    const e = {};
    if (!v.name.trim()) e.name = 'Category name is required.';
    else if (v.name.trim().length > 40) e.name = 'Keep it under 40 characters.';
    if (!v.slug.trim()) e.slug = 'Slug is required.';
    else if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(v.slug)) e.slug = 'Use lowercase letters, numbers and single hyphens.';
    else if (db.categories.some((c) => c.id !== id && (c.slug === v.slug || c.id === v.slug))) e.slug = 'This slug is already used.';
    return e;
  });

  // The slug follows the name until someone edits it by hand.
  const fields = {
    ...form,
    set: (k, value) => {
      if (k === 'slug') setAutoSlug(false);
      form.set(k, value);
      if (k === 'name' && autoSlug) form.set('slug', slugify(value));
    },
  };

  const save = (v) => {
    const old = category?.art;
    const data = {
      name: v.name.trim(), slug: v.slug, description: v.description.trim(), status: v.visible ? 'active' : 'hidden',
      art: old?.kind === v.kind ? old : { kind: v.kind, tone: TONE_FOR[v.kind] || 'stone', c: G, k: '#2F4BD6' },
    };
    update((s) => {
      if (id) Object.assign(byId(s.db.categories, id), data);
      else s.db.categories.push({ id: v.slug, createdAt: Date.now(), ...data });
    });
    notify(id ? 'Category updated' : 'Category created');
    onClose();
  };

  return (
    <Overlay className="dialog wide" labelledBy="cat-title" onClose={onClose}>
      <form onSubmit={(e) => form.submit(e, save)} noValidate>
        <div className="dialog-h">
          <div className="stack g4 f1"><h2 className="t-h5" id="cat-title">{id ? 'Edit category' : 'New category'}</h2><p className="t-small muted">Categories group products and power the filters.</p></div>
          <IconButton icon="x" label="Close" tip={false} onClick={onClose} />
        </div>
        <div className="dialog-b stack g16" style={{ color: 'inherit' }}>
          <Field form={fields} k="name" label="Name" required placeholder="e.g. Audio" data-autofocus />
          <Field form={fields} k="slug" label="Slug" required prefix={<span className="t-small">/shop/</span>} help="Used in the category URL." />
          <Field form={fields} k="description" label="Description" area rows={3} max={140} />
          <div className="stack g8">
            <span className="lbl">Cover illustration</span>
            <div className="art-pick" role="group" aria-label="Cover illustration">
              {ART_KINDS.map((kind) => (
                <button key={kind} type="button" aria-label={kind} aria-pressed={form.values.kind === kind} onClick={() => form.set('kind', kind)}><Art art={{ kind, tone: 'mist', c: G, k: '#2F4BD6' }} /></button>
              ))}
            </div>
          </div>
          <Toggle kind="sw" checked={form.values.visible} onChange={(x) => form.set('visible', x)}>Visible to customers</Toggle>
        </div>
        <div className="dialog-f">
          <Button variant="outlined" onClick={onClose}>Cancel</Button>
          <Button type="submit">{id ? 'Save changes' : 'Create category'}</Button>
        </div>
      </form>
    </Overlay>
  );
}

function Categories() {
  const { db, update, notify, confirm } = useStore();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(null); // null, 'new' or a category
  const count = (id) => db.products.filter((p) => p.categoryId === id).length;
  const visibility = (c) => <StatusChip status={c.status} label={c.status === 'hidden' ? 'Hidden' : 'Visible'} />;

  const remove = (c) => {
    const n = count(c.id);
    if (n) {
      confirm({
        icon: 'alert', tone: 'warning', title: `Can’t delete “${c.name}” yet`, ok: 'View products',
        body: `${plural(n, 'product')} still use this category. Move them to another category or delete them first.`,
        onConfirm: () => navigate(`/products?category=${c.id}`),
      });
      return;
    }
    confirm({
      title: 'Delete category?', body: `“${c.name}” will be removed. This can’t be undone.`, ok: 'Delete', danger: true,
      onConfirm: () => {
        update((s) => { s.db.categories = s.db.categories.filter((x) => x.id !== c.id); });
        notify('Category deleted');
      },
    });
  };

  const addButton = <Button icon="plus" onClick={() => setEditing('new')}>New category</Button>;

  return (
    <>
      <PageHeader title="Categories" subtitle={`${plural(db.categories.length, 'category')} · group products for navigation and filters`}>{addButton}</PageHeader>
      <Card>
        {!db.categories.length ? <Empty icon="tag" title="No categories" action={addButton}>Create a category to organise products.</Empty> : (
          <>
            <div className="tbl-wrap resp">
              <table className="tbl">
                <thead><tr><th>Category</th><th className="hide-md">Slug</th><th className="r">Products</th><th>Status</th><th className="hide-md">Created</th><th className="w1"><span className="sr">Actions</span></th></tr></thead>
                <tbody>
                  {db.categories.map((c) => (
                    <tr key={c.id}>
                      <td><div className="cell-main"><Thumb art={c.art} /><div><b>{c.name}</b><span className="t-cap muted">{c.description}</span></div></div></td>
                      <td className="hide-md"><code className="muted">/{c.slug}</code></td>
                      <td className="r num">{count(c.id)}</td>
                      <td>{visibility(c)}</td>
                      <td className="hide-md muted nowrap t-small">{fmtDate(c.createdAt)}</td>
                      <td className="nowrap">
                        <IconButton icon="edit" label={`Edit ${c.name}`} tip={false} className="sm" onClick={() => setEditing(c)} />
                        <IconButton icon="trash" label={`Delete ${c.name}`} tip={false} className="sm" onClick={() => remove(c)} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mlist">
              {db.categories.map((c) => (
                <div key={c.id} className="mitem" style={{ cursor: 'default' }}>
                  <Thumb art={c.art} size="lg" />
                  <span className="stack f1 g4"><b>{c.name}</b><span className="t-cap muted">{plural(count(c.id), 'product')}</span><span className="row">{visibility(c)}</span></span>
                  <IconButton icon="edit" label={`Edit ${c.name}`} tip={false} onClick={() => setEditing(c)} />
                  <IconButton icon="trash" label={`Delete ${c.name}`} tip={false} onClick={() => remove(c)} />
                </div>
              ))}
            </div>
          </>
        )}
      </Card>
      {editing && <CategoryDialog category={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
    </>
  );
}

export default Categories;
