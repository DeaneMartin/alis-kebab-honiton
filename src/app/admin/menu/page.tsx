'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Plus, Pencil, Trash2, Search, Eye, EyeOff, Star, Flame, Leaf } from 'lucide-react';
import { ImageUpload } from '@/components/admin/ImageUpload';
import { formatPrice } from '@/lib/utils/formatting';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Product = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Category = any;

const EMPTY_PRODUCT = {
  name: '',
  slug: '',
  description: '',
  category_id: '',
  base_price: 0,
  image_url: '',
  is_popular: false,
  is_vegetarian: false,
  is_vegan: false,
  is_spicy: false,
  is_gluten_free: false,
  allergens: [] as string[],
  is_active: true,
};

function slugify(s: string) {
  return s.toLowerCase().trim()
    .replace(/&/g, ' and ')
    .replace(/[''"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function AdminMenu() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState<string>('all');
  const [editing, setEditing] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchAll = async () => {
    setLoading(true);
    const [prodsRes, catsRes] = await Promise.all([
      fetch('/api/admin/products', { cache: 'no-store' }),
      fetch('/api/admin/categories', { cache: 'no-store' }),
    ]);
    const prods = await prodsRes.json();
    const cats = await catsRes.json();
    setProducts(prods.products || []);
    setCategories(cats.categories || []);
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, []);

  async function toggleActive(id: string, current: boolean) {
    await fetch(`/api/admin/products/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active: !current }),
    });
    fetchAll();
  }

  async function saveProduct() {
    if (!editing) return;
    setSaving(true);
    const isNew = !editing.id;
    const url = isNew ? '/api/admin/products' : `/api/admin/products/${editing.id}`;
    const method = isNew ? 'POST' : 'PATCH';
    const body = {
      ...editing,
      slug: editing.slug || slugify(editing.name),
      base_price: Number(editing.base_price),
    };
    delete body.id;
    delete body.created_at;
    delete body.updated_at;
    delete body.store_id;
    delete body.category;
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    setSaving(false);
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || 'Save failed');
      return;
    }
    setEditing(null);
    fetchAll();
  }

  async function deleteProduct(id: string, name: string) {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
    fetchAll();
  }

  const filtered = products.filter((p) => {
    if (filterCat !== 'all' && p.category_id !== filterCat) return false;
    if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  if (loading) return <p className="text-warm-light">Loading menu...</p>;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tightest">Menu</h1>
          <p className="text-sm text-warm-light mt-1">{products.length} products across {categories.length} categories. Upload photos, edit prices, hide items in seconds.</p>
        </div>
        <button
          onClick={() => setEditing({ ...EMPTY_PRODUCT })}
          className="btn-primary"
        >
          <Plus className="h-4 w-4" /> Add product
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap items-center">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-warm-light/60" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products…"
            className="input-field pl-10 py-2 text-sm"
          />
        </div>
        <select
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value)}
          className="input-field py-2 text-sm w-auto"
        >
          <option value="all">All categories ({products.length})</option>
          {categories.map((c) => {
            const count = products.filter((p) => p.category_id === c.id).length;
            return <option key={c.id} value={c.id}>{c.name} ({count})</option>;
          })}
        </select>
      </div>

      {/* Product grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((p) => (
          <div key={p.id} className="card flex flex-col overflow-hidden">
            <div className="relative aspect-[4/3] bg-warm-cream">
              {p.image_url ? (
                <Image src={p.image_url} alt={p.name} fill sizes="300px" className="object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-5xl opacity-30">🍽️</div>
              )}
              <div className="absolute top-2 left-2 flex gap-1 flex-wrap max-w-[calc(100%-3rem)]">
                {p.is_popular && <span className="badge bg-brand-500 text-white text-[10px]"><Star className="h-2.5 w-2.5 fill-current" /> Top</span>}
                {p.is_vegetarian && <span className="badge bg-green-500 text-white text-[10px]"><Leaf className="h-2.5 w-2.5" /> Veggie</span>}
                {p.is_spicy && <span className="badge bg-saffron-500 text-white text-[10px]"><Flame className="h-2.5 w-2.5" /> Spicy</span>}
              </div>
              {!p.is_active && (
                <div className="absolute inset-0 bg-warm-dark/60 flex items-center justify-center">
                  <span className="rounded-full bg-warm-dark/90 text-white px-3 py-1 text-xs font-bold">HIDDEN</span>
                </div>
              )}
            </div>
            <div className="p-3 flex flex-col flex-1">
              <h3 className="font-semibold line-clamp-1">{p.name}</h3>
              <p className="text-xs text-warm-light line-clamp-1 mt-0.5">
                {categories.find((c) => c.id === p.category_id)?.name || '—'}
              </p>
              <p className="font-display font-bold text-brand-500 tabular-nums mt-1">
                {formatPrice(Number(p.base_price))}
              </p>
              <div className="mt-auto pt-3 flex gap-1.5">
                <button
                  onClick={() => toggleActive(p.id, p.is_active)}
                  className="btn-ghost flex-1 text-xs py-1.5"
                  title={p.is_active ? 'Hide from customers' : 'Show to customers'}
                >
                  {p.is_active ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                  {p.is_active ? 'Visible' : 'Hidden'}
                </button>
                <button
                  onClick={() => setEditing(p)}
                  className="btn-secondary text-xs py-1.5 px-3"
                  title="Edit"
                >
                  <Pencil className="h-3 w-3" />
                </button>
                <button
                  onClick={() => deleteProduct(p.id, p.name)}
                  className="btn-secondary text-xs py-1.5 px-3 hover:border-red-500 hover:text-red-500"
                  title="Delete"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="col-span-full text-center text-warm-light py-12">
            {search || filterCat !== 'all' ? 'No products match those filters.' : 'No products yet — click "Add product".'}
          </p>
        )}
      </div>

      {/* Edit modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in" onClick={() => setEditing(null)}>
          <div className="bg-warm-paper rounded-3xl shadow-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b border-warm-dark/8 px-6 py-4 flex items-center justify-between z-10">
              <h2 className="font-display text-xl font-bold tracking-tightest">
                {editing.id ? 'Edit product' : 'Add product'}
              </h2>
              <button onClick={() => setEditing(null)} className="text-warm-light hover:text-warm-dark text-xl">✕</button>
            </div>
            <div className="p-6 space-y-5">
              <ImageUpload
                value={editing.image_url}
                onChange={(url) => setEditing({ ...editing, image_url: url || '' })}
                folder="products"
                label="Product photo"
              />

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold mb-1">Name <span className="text-brand-500">*</span></label>
                  <input
                    type="text"
                    value={editing.name}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value, slug: editing.slug || slugify(e.target.value) })}
                    className="input-field"
                    placeholder="e.g. Doner Kebab"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Slug <span className="text-warm-light/70 text-xs font-normal">(URL)</span></label>
                  <input
                    type="text"
                    value={editing.slug}
                    onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })}
                    className="input-field font-mono text-sm"
                    placeholder="doner-kebab"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Category <span className="text-brand-500">*</span></label>
                  <select
                    value={editing.category_id}
                    onChange={(e) => setEditing({ ...editing, category_id: e.target.value })}
                    className="input-field"
                  >
                    <option value="">Choose…</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold mb-1">Description</label>
                  <textarea
                    value={editing.description || ''}
                    onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                    className="input-field h-20 resize-none text-sm"
                    placeholder="Short, mouth-watering description"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Price (£) <span className="text-brand-500">*</span></label>
                  <input
                    type="number"
                    min="0"
                    step="0.10"
                    value={editing.base_price}
                    onChange={(e) => setEditing({ ...editing, base_price: e.target.value })}
                    className="input-field tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Sort order</label>
                  <input
                    type="number"
                    value={editing.sort_order || 0}
                    onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })}
                    className="input-field tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Tags</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { key: 'is_popular',     label: '🔥 Popular' },
                    { key: 'is_vegetarian',  label: '🌱 Vegetarian' },
                    { key: 'is_vegan',       label: '🌱 Vegan' },
                    { key: 'is_spicy',       label: '🌶 Spicy' },
                    { key: 'is_gluten_free', label: 'Gluten-free' },
                    { key: 'is_active',      label: 'Visible' },
                  ].map((t) => (
                    <label key={t.key} className={`flex items-center gap-2 rounded-xl border-2 px-3 py-2 text-sm font-medium cursor-pointer transition-colors ${
                      editing[t.key] ? 'border-brand-500 bg-brand-50 text-brand-600' : 'border-warm-dark/10 hover:border-warm-dark/20'
                    }`}>
                      <input
                        type="checkbox"
                        checked={!!editing[t.key]}
                        onChange={(e) => setEditing({ ...editing, [t.key]: e.target.checked })}
                        className="hidden"
                      />
                      {t.label}
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">Allergens <span className="text-warm-light/70 text-xs font-normal">(comma-separated)</span></label>
                <input
                  type="text"
                  value={(editing.allergens || []).join(', ')}
                  onChange={(e) => setEditing({ ...editing, allergens: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
                  className="input-field"
                  placeholder="Gluten, Dairy, Sesame"
                />
              </div>
            </div>

            <div className="sticky bottom-0 bg-white border-t border-warm-dark/8 px-6 py-4 flex items-center justify-end gap-3">
              <button onClick={() => setEditing(null)} className="btn-secondary">Cancel</button>
              <button
                onClick={saveProduct}
                disabled={saving || !editing.name || !editing.category_id || Number(editing.base_price) < 0}
                className="btn-primary"
              >
                {saving ? 'Saving…' : editing.id ? 'Save changes' : 'Add product'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
